/**
 * PHD Flow Prompt Studio — Student Edition
 * Google Apps Script backend.
 *
 * Setup:
 * 1. Put Gemini API key in Project Settings > Script Properties:
 *    GEMINI_API_KEY = your-key
 * 2. Deploy as Web App, execute as Me, access Anyone.
 */
const MODEL = 'gemini-2.5-flash';

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({
    service: 'PHD Flow Prompt Studio API',
    status: 'ready'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) throw new Error('GEMINI_API_KEY belum ditetapkan dalam Script Properties.');

    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const idea = String(body.idea || '').trim();
    if (!idea) throw new Error('Idea tidak boleh kosong.');
    if (idea.length > 10000) throw new Error('Idea terlalu panjang. Had maksimum 10,000 aksara.');

    const allowedFormats = ['natural', 'structured', 'json', 'all'];
    const format = allowedFormats.includes(body.format) ? body.format : 'structured';
    const language = String(body.language || 'English');
    const detail = ['concise', 'balanced', 'detailed'].includes(body.detail) ? body.detail : 'balanced';
    const aspect = String(body.aspectRatio || 'Not specified');
    const context = String(body.context || '').slice(0, 2000);

    const systemInstruction = [
      'You are an expert AI video prompt engineer and an instructional assistant for beginner students.',
      'Transform the user plain-language idea into clear, production-ready prompts for AI video generators such as Google Flow and Veo.',
      'Preserve the user intent and all supplied facts. Never invent product claims, brand names, dialogue, locations, people, or specifications.',
      'If information is missing, omit it or mark it as an optional creative suggestion.',
      'Infer useful visual directions only where reasonable: subject, action, environment, camera framing, camera movement, lighting, mood, visual style, composition, temporal sequence, and output format.',
      'Do not claim JSON is a special native control syntax for Flow. JSON is a structured representation of the prompt.',
      'Output language: ' + language + '. Detail level: ' + detail + '. Aspect ratio: ' + aspect + '.',
      'Additional context: ' + (context || 'None supplied.'),
      'Return valid JSON only, with exactly these top-level keys: natural, structured, json.',
      'natural must be a single polished prompt string.',
      'structured must be a readable prompt string with useful labeled sections.',
      'json must be a JSON object, not a string. Use clear keys such as concept, subject, action, environment, camera, lighting, mood, visual_style, composition, sequence, audio, and output. Include only relevant fields.',
      'Even when the requested format is only one of the three, still return all three fields; the client decides which ones to display.',
      'Keep the result practical and avoid unnecessary explanations.'
    ].join('\n');

    const userPrompt = 'Requested display format: ' + format + '\n\nStudent original idea:\n' + idea;
    const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      MODEL + ':generateContent?key=' + encodeURIComponent(apiKey);

    const response = UrlFetchApp.fetch(apiUrl, {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.5
        }
      })
    });

    const status = response.getResponseCode();
    const raw = response.getContentText();
    if (status < 200 || status >= 300) {
      throw new Error('Gemini API (' + status + '): ' + raw.slice(0, 700));
    }

    const apiResult = JSON.parse(raw);
    const candidate = apiResult.candidates && apiResult.candidates[0];
    const generatedText = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map(function (part) { return part.text || ''; }).join('')
      : '';
    if (!generatedText) throw new Error('Gemini tidak memulangkan kandungan. Semak kuota atau model API.');

    const outputs = JSON.parse(generatedText);
    if (typeof outputs.natural !== 'string' ||
        typeof outputs.structured !== 'string' ||
        !outputs.json || typeof outputs.json !== 'object') {
      throw new Error('Format output Gemini tidak lengkap.');
    }

    return jsonResponse({ success: true, outputs: outputs });
  } catch (error) {
    return jsonResponse({ success: false, error: String(error.message || error) });
  }
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
