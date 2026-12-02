import { AuthRepository } from './auth.repository.js';
import { AuthCrypto } from './auth.crypto.js';
import { TotpHelper } from './totp.helper.js';
import { AuthUser, AdminLoginControls, AuthSession } from './auth.types.js';
import { AdminPortalService } from '../admin-portal/admin-portal.service.js';
import { supabaseAdminClient } from '../../core/config/supabase.admin.js';

export class AuthService {
  /**
   * Client & Admin Login with email, password, and optional 2FA TOTP code
   * Automatically resolves assigned role, company branding, and module permissions.
   */
  static async login(
    email: string,
    pass: string,
    ip = '127.0.0.1',
    _userAgent = 'Web-Browser',
    totpCode?: string
  ): Promise<AuthSession> {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !pass) {
      throw new Error('Email and password are required');
    }

    const user = await AuthRepository.findByEmail(cleanEmail);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const controls = await AuthRepository.getControls();

    // 1. Check if user is locked due to excessive failed attempts
    if (user.locked_until) {
      const lockExpiry = new Date(user.locked_until).getTime();
      if (Date.now() < lockExpiry) {
        const remainingMinutes = Math.ceil((lockExpiry - Date.now()) / (60 * 1000));
        throw new Error(
          `Account is temporarily locked due to failed attempts. Try again in ${remainingMinutes} minute(s) or contact your Administrator.`
        );
      } else {
        // Lock expired, reset lock
        await AuthRepository.update(user.id, {
          locked_until: null,
          failed_login_attempts: 0,
        });
        user.failed_login_attempts = 0;
      }
    }

    // 2. Full Admin Login Control Check: is login_enabled toggled on?
    if (user.login_enabled === false) {
      throw new Error(
        'Access Denied: Your login access has been disabled by the Administrator. Please contact system admin for permission.'
      );
    }

    // 3. User Account Status Check
    if (user.status === 'SUSPENDED') {
      throw new Error(
        'Account Suspended: Your account has been suspended by the Administrator. Access is currently revoked.'
      );
    }

    if (user.status === 'PENDING_APPROVAL') {
      throw new Error(
        'Account Pending: Your account is awaiting review and activation by the Administrator. Please check back shortly.'
      );
    }

    // 4. Verify Password
    const passwordMatch = AuthCrypto.verifyPassword(pass, user.password_hash, user.salt);
    if (!passwordMatch) {
      const attempts = (user.failed_login_attempts || 0) + 1;
      const updates: any = { failed_login_attempts: attempts };

      if (attempts >= controls.max_login_attempts) {
        const lockDurationMs = (controls.lockout_minutes || 15) * 60 * 1000;
        updates.locked_until = new Date(Date.now() + lockDurationMs).toISOString();
      }

      await AuthRepository.update(user.id, updates);

      if (attempts >= controls.max_login_attempts) {
        throw new Error(
          `Maximum login attempts exceeded. Account is locked for ${controls.lockout_minutes} minutes.`
        );
      }

      throw new Error('Invalid email or password');
    }

    // 4.5. 2FA (Google Authenticator / Microsoft Authenticator) Check
    if ((user as any).two_factor_enabled) {
      const secret = (user as any).two_factor_secret;
      if (!totpCode || !totpCode.trim()) {
        return {
          requires_2fa: true,
          two_factor_provider: (user as any).two_factor_provider || 'both',
          email: user.email,
          token: '',
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.full_name,
            company: user.company,
            two_factor_enabled: true,
            two_factor_provider: (user as any).two_factor_provider || 'both',
            tenant_id: user.tenant_id,
            status: user.status,
            login_enabled: user.login_enabled,
          },
          expiresIn: 0,
        };
      }
      if (!secret || !TotpHelper.verifyTotpCode(secret, totpCode)) {
        throw new Error('Invalid 2FA authenticator code. Please check Google or Microsoft Authenticator and try again.');
      }
    }

    // 5. Successful login: Reset failed attempts, log timestamp, IP, and increment user & company login counts in Supabase
    const nextLoginCount = ((user as any).login_count || 0) + 1;
    const nowIso = new Date().toISOString();
    await AuthRepository.update(user.id, {
      failed_login_attempts: 0,
      locked_until: null,
      last_login_at: nowIso,
      last_login_ip: ip,
      login_count: nextLoginCount,
    } as any);

    // Persist login & company login counts to Supabase
    try {
      const compName = user.company || 'AuditAI Enterprise Governance';
      const { data: existingComp } = await supabaseAdminClient
        .from('companies')
        .select('id, login_count')
        .eq('company_name', compName)
        .maybeSingle();

      if (existingComp) {
        await supabaseAdminClient
          .from('companies')
          .update({ login_count: (existingComp.login_count || 0) + 1, last_login_at: nowIso, updated_at: nowIso })
          .eq('id', existingComp.id);
      } else {
        await supabaseAdminClient
          .from('companies')
          .insert({ company_name: compName, login_count: 1, last_login_at: nowIso });
      }

      await supabaseAdminClient.from('login_logs').insert({
        email: user.email,
        role: user.role,
        ip_address: ip,
        user_agent: _userAgent,
        event_type: 'LOGIN_SUCCESS',
        two_factor_used: Boolean((user as any).two_factor_enabled),
      });
    } catch {}

    const companyOrg = AdminPortalService.getCompanyProfileByName(user.company);

    const token = AuthCrypto.signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenant_id,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        company: user.company,
        company_logo: companyOrg?.logo_url || '',
        company_modules: companyOrg?.enabled_modules,
        two_factor_enabled: !!(user as any).two_factor_enabled,
        two_factor_provider: (user as any).two_factor_provider || 'both',
        tenant_id: user.tenant_id,
        status: user.status,
        login_enabled: user.login_enabled,
      },
      expiresIn: controls.session_timeout_hours * 3600,
    };
  }

  /**
   * Configure / Toggle 2FA (Google & Microsoft Authenticator) for a user or email
   */
  static async configureTwoFactor(
    userIdOrEmail: string,
    enabled: boolean,
    provider: 'google' | 'microsoft' | 'both' = 'both'
  ) {
    let user = await AuthRepository.findById(userIdOrEmail);
    if (!user) {
      user = await AuthRepository.findByEmail(userIdOrEmail.toLowerCase());
    }
    if (!user) {
      throw new Error('User not found for 2FA configuration.');
    }

    const secret = enabled
      ? ((user as any).two_factor_secret || TotpHelper.generateBase32Secret())
      : (user as any).two_factor_secret || null;

    await AuthRepository.update(user.id, {
      two_factor_enabled: enabled,
      two_factor_provider: provider,
      two_factor_secret: secret,
    } as any);

    const otpauth_uri = secret ? TotpHelper.buildOtpAuthUri(user.email, secret) : '';
    const qr_url = otpauth_uri ? TotpHelper.buildQrCodeImageUrl(otpauth_uri) : '';

    return {
      user_id: user.id,
      email: user.email,
      two_factor_enabled: enabled,
      two_factor_provider: provider,
      secret: enabled ? secret : undefined,
      otpauth_uri: enabled ? otpauth_uri : undefined,
      qr_url: enabled ? qr_url : undefined,
    };
  }

  /**
   * Client Self-Registration (Controlled by Admin policy)
   */
  static async register(data: {
    email: string;
    password: string;
    full_name: string;
    company?: string;
    phone?: string;
    role?: 'admin' | 'client';
  }): Promise<{ user: AuthUser; message: string }> {
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const existing = await AuthRepository.findByEmail(cleanEmail);
    if (existing) {
      throw new Error('A user with this email address already exists');
    }

    const controls = await AuthRepository.getControls();
    if (!controls.allow_client_self_registration && data.role !== 'admin') {
      throw new Error('User self-registration is currently disabled by the Administrator');
    }

    // If admin approval is required, default to PENDING_APPROVAL and login_enabled: false
    const requireApproval = controls.require_admin_approval;
    const status = requireApproval ? 'PENDING_APPROVAL' : 'ACTIVE';
    const login_enabled = !requireApproval;

    const { hash, salt } = AuthCrypto.hashPassword(data.password);

    const user = await AuthRepository.create({
      email: cleanEmail,
      password_hash: hash,
      salt,
      role: data.role === 'admin' ? 'admin' : 'client',
      full_name: data.full_name,
      company: data.company,
      phone: data.phone,
      status,
      login_enabled,
    });

    const message = requireApproval
      ? 'Registration successful. Your account is pending administrator approval before you can log in.'
      : 'Account created successfully. You may now log in.';

    return { user, message };
  }

  /* ------------------------------------------------------------------ */
  /* ADMIN-ONLY USER & LOGIN MANAGEMENT METHODS                         */
  /* ------------------------------------------------------------------ */

  /**
   * Admin lists all users across the system
   */
  static async adminListUsers(): Promise<AuthUser[]> {
    return AuthRepository.listAll();
  }

  /**
   * Admin creates a new client or admin user directly
   */
  static async adminCreateUser(
    adminId: string,
    data: {
      email: string;
      password: string;
      full_name: string;
      role: 'admin' | 'client';
      company?: string;
      phone?: string;
      login_enabled?: boolean;
      status?: 'ACTIVE' | 'SUSPENDED' | 'PENDING_APPROVAL';
    }
  ): Promise<AuthUser> {
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const existing = await AuthRepository.findByEmail(cleanEmail);
    if (existing) {
      throw new Error('User with this email already exists');
    }

    const { hash, salt } = AuthCrypto.hashPassword(data.password);
    const user = await AuthRepository.create({
      email: cleanEmail,
      password_hash: hash,
      salt,
      role: data.role || 'client',
      full_name: data.full_name,
      company: data.company,
      phone: data.phone,
      status: data.status || 'ACTIVE',
      login_enabled: data.login_enabled !== undefined ? data.login_enabled : true,
    });

    await AuthRepository.recordLog({
      admin_id: adminId,
      target_user_id: user.id,
      action: 'USER_CREATED_BY_ADMIN',
      details: { email: user.email, role: user.role, status: user.status },
    });

    return user;
  }

  /**
   * Admin toggles user login control and status
   */
  static async adminToggleUserLogin(
    adminId: string,
    targetUserId: string,
    params: {
      login_enabled?: boolean;
      status?: 'ACTIVE' | 'SUSPENDED' | 'PENDING_APPROVAL';
      role?: 'admin' | 'client';
    }
  ): Promise<AuthUser> {
    const user = await AuthRepository.findById(targetUserId);
    if (!user) throw new Error('User not found');

    const updates: any = {};
    if (params.login_enabled !== undefined) updates.login_enabled = Boolean(params.login_enabled);
    if (params.status) updates.status = params.status;
    if (params.role) updates.role = params.role;

    const updated = await AuthRepository.update(targetUserId, updates);
    if (!updated) throw new Error('Failed to update user login controls');

    await AuthRepository.recordLog({
      admin_id: adminId,
      target_user_id: targetUserId,
      action: 'LOGIN_CONTROLS_UPDATED',
      details: params,
    });

    return updated;
  }

  /**
   * Admin resets user password
   */
  static async adminResetPassword(
    adminId: string,
    targetUserId: string,
    newPass: string
  ): Promise<void> {
    if (!newPass || newPass.length < 6) {
      throw new Error('New password must be at least 6 characters long');
    }

    const user = await AuthRepository.findById(targetUserId);
    const nextChangeCount = ((user as any)?.password_change_count || 0) + 1;
    const { hash, salt } = AuthCrypto.hashPassword(newPass);
    await AuthRepository.update(targetUserId, {
      password_hash: hash,
      salt,
      current_password_hash: hash,
      password_change_count: nextChangeCount,
      last_password_changed_at: new Date().toISOString(),
      failed_login_attempts: 0,
      locked_until: null,
    } as any);

    try {
      if (user) {
        await supabaseAdminClient.from('password_change_logs').insert({
          email: user.email,
          company_name: user.company || 'AuditAI Enterprise',
          change_number: nextChangeCount,
          changed_by: adminId,
          is_upcoming_scheduled: false,
        });
      }
    } catch {}

    await AuthRepository.recordLog({
      admin_id: adminId,
      target_user_id: targetUserId,
      action: 'PASSWORD_RESET_BY_ADMIN',
      details: { timestamp: new Date().toISOString() },
    });
  }

  /**
   * Admin deletes or deactivates user
   */
  static async adminDeleteUser(adminId: string, targetUserId: string): Promise<void> {
    await AuthRepository.delete(targetUserId);
    await AuthRepository.recordLog({
      admin_id: adminId,
      target_user_id: targetUserId,
      action: 'USER_DELETED_BY_ADMIN',
      details: { deletedAt: new Date().toISOString() },
    });
  }

  /**
   * Get global login security policies
   */
  static async adminGetControls(): Promise<AdminLoginControls> {
    return AuthRepository.getControls();
  }

  /**
   * Update global login policies
   */
  static async adminUpdateControls(
    adminId: string,
    updates: Partial<AdminLoginControls>
  ): Promise<AdminLoginControls> {
    const controls = await AuthRepository.updateControls(updates);
    await AuthRepository.recordLog({
      admin_id: adminId,
      action: 'SYSTEM_LOGIN_POLICY_UPDATED',
      details: updates,
    });
    return controls;
  }

  /**
   * Get audit logs
   */
  static async adminGetAuditLogs() {
    return AuthRepository.getLogs();
  }
}
