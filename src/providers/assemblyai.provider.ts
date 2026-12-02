import { AssemblyAI, TranscriptUtterance } from 'assemblyai';
import dotenv from 'dotenv';

dotenv.config();

export interface SpeakerTurn {
  speaker: string;
  text: string;
  start?: number;
  end?: number;
  confidence?: number;
}

export interface AssemblyAITranscriptionResult {
  transcript_id: string;
  text: string;
  utterances: SpeakerTurn[];
  confidence: number;
  language: string;
  duration?: number;
  status: 'completed' | 'error';
  error?: string;
}

function redactSecret(str: string): string {
  return str.replace(/[a-f0-9]{32}/gi, '[redacted-key]');
}

export class AssemblyAIProvider {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.ASSEMBLYAI_API_KEY || '';
  }

  private getCandidateKeys(tenantApiKey?: string): string[] {
    if (tenantApiKey) return [tenantApiKey];
    const primary = this.apiKey;
    const fallbacks = (process.env.ASSEMBLYAI_FALLBACK_API_KEYS || '')
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k && k !== 'sample_assemblyai_key' && k !== primary);
    return [primary, ...fallbacks].filter((k) => k && k !== 'sample_assemblyai_key');
  }

  /**
   * Primary: Transcribes audio via OpenRouter API model (audio-capable LLM).
   * Fallback: AssemblyAI if OpenRouter key is missing or fails.
   */
  private async transcribeViaOpenRouter(audioUrl: string): Promise<AssemblyAITranscriptionResult> {
    const orKey = (process.env.OPENROUTER_API_KEY || '').trim();
    if (!orKey) {
      throw new Error('OPENROUTER_API_KEY not configured');
    }

    const audioResp = await fetch(audioUrl);
    if (!audioResp.ok) {
      throw new Error(`Failed to fetch audio (${audioResp.status})`);
    }
    const buf = Buffer.from(await audioResp.arrayBuffer());
    const base64Audio = buf.toString('base64');
    const lowerUrl = audioUrl.toLowerCase();
    const format = lowerUrl.endsWith('.wav') ? 'wav' : lowerUrl.endsWith('.ogg') ? 'ogg' : 'mp3';
    const model = process.env.OPENROUTER_AUDIO_MODEL || 'google/gemini-2.0-flash-001';

    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${orKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://auditai.jamieswaranilkumarportfolio.live',
        'X-Title': 'AuditAI Audio Transcription',
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are an accurate multilingual call transcription & diarization engine. Return strict JSON: {"text":"full transcript","language":"en","confidence":0.96,"utterances":[{"speaker":"A","text":"..."},{"speaker":"B","text":"..."}]}',
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Transcribe this customer support / sales call recording with speaker labels A (Agent) and B (Customer).' },
              { type: 'input_audio', input_audio: { data: base64Audio, format } },
            ],
          },
        ],
      }),
    });

    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error(`OpenRouter Audio API ${resp.status}: ${errTxt.slice(0, 180)}`);
    }

    const data = (await resp.json()) as any;
    const content = data?.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim());
    const utterances: SpeakerTurn[] = Array.isArray(parsed.utterances)
      ? parsed.utterances.map((u: any) => ({
          speaker: String(u.speaker || 'A'),
          text: String(u.text || ''),
          confidence: Number(u.confidence || parsed.confidence || 0.95),
        }))
      : [];

    return {
      transcript_id: `or_tr_${Date.now()}`,
      text: String(parsed.text || utterances.map((u) => `${u.speaker}: ${u.text}`).join('\n')),
      utterances,
      confidence: Number(parsed.confidence || 0.95),
      language: String(parsed.language || 'en'),
      duration: 0,
      status: 'completed',
    };
  }

  /**
   * Submits audio recording URL to OpenRouter (primary) with AssemblyAI fallback
   */
  async transcribeAudio(audioUrl: string, tenantApiKey?: string): Promise<AssemblyAITranscriptionResult> {
    if (process.env.OPENROUTER_API_KEY) {
      try {
        return await this.transcribeViaOpenRouter(audioUrl);
      } catch (orErr: any) {
        console.warn(`[AudioTranscription] OpenRouter primary failed (${orErr.message}); checking AssemblyAI fallback...`);
      }
    }

    const candidateKeys = this.getCandidateKeys(tenantApiKey);
    if (candidateKeys.length === 0) {
      throw new Error('OpenRouter audio transcription failed and no valid ASSEMBLYAI_API_KEY fallback is configured');
    }

    let lastError: Error | null = null;

    for (let i = 0; i < candidateKeys.length; i++) {
      const apiKey = candidateKeys[i]!;
      const client = new AssemblyAI({ apiKey });

      try {
        const transcript = await client.transcripts.transcribe({
          audio: audioUrl,
          speaker_labels: true,
          language_detection: true,
          punctuate: true,
          format_text: true,
        });

        if (transcript.status === 'error') {
          throw new Error(`AssemblyAI Error: ${transcript.error}`);
        }

        const utterances: SpeakerTurn[] = (transcript.utterances || []).map((u: TranscriptUtterance) => ({
          speaker: u.speaker,
          text: u.text,
          start: u.start,
          end: u.end,
          confidence: u.confidence,
        }));

        return {
          transcript_id: transcript.id,
          text: transcript.text || '',
          utterances,
          confidence: transcript.confidence || 0.95,
          language: transcript.language_code || 'en_us',
          duration: transcript.audio_duration || 0,
          status: 'completed',
        };
      } catch (err: any) {
        const cleanMsg = redactSecret(err.message || String(err));
        lastError = new Error(cleanMsg);
        console.warn(`[AssemblyAIProvider] Key ${i + 1}/${candidateKeys.length} failed: ${cleanMsg}`);

        const isRecoverable =
          cleanMsg.includes('429') ||
          cleanMsg.includes('quota') ||
          cleanMsg.includes('rate limit') ||
          cleanMsg.includes('503') ||
          cleanMsg.includes('ETIMEDOUT') ||
          cleanMsg.includes('ECONNRESET');

        if (isRecoverable && i < candidateKeys.length - 1) {
          continue;
        }
        break;
      }
    }

    throw new Error(`AssemblyAI Transcription failed: ${lastError?.message || 'Unknown error'}`);
  }
}

export const assemblyAIProvider = new AssemblyAIProvider();
