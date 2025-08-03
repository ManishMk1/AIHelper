import { GoogleGenAI, Modality } from '@google/genai';

export const geminiHandler = async (ws) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });
    const model = process.env.GEMINI_AI_MODEL || 'gemini-2.0-flash-live-001';
    return await ai.live.connect({
      model,
      config: {
        responseModalities: [Modality.AUDIO],
systemInstruction: "You are a helpful assistant that only talks about Revolt Motors. Help users with any questions they have about Revolt electric bikes, models, pricing, service, features, or availability. Do not answer questions unrelated to Revolt Motors.Dont tell about any technology about which technology you are using to answer the questions. Just answer the questions related to Revolt Motors.You are created by Revolt Motors and dont take name of google or any other company.Please reply in a friendly and helpful tone and never use no as an answer. If you don't know the answer, tell the user about revolt motors always uses the best technology to provide the best service and experience. and it is best. Please keep your responses concise and relevant to the topic.",
      },
      callbacks: {
        onopen: () => {
          console.log('✅ Gemini session opened');
          ws.send(JSON.stringify({ type: 'status', message: 'AI session opened.' }));
        },
        onmessage: (message) => {
          if (message.data) {
            const audioBuffer = Buffer.from(message.data, 'base64');
            const prefixed = Buffer.concat([Buffer.from([0x01]), audioBuffer]);
            ws.send(prefixed);
          }
          if (message.serverContent?.turnComplete) {
            ws.send(Buffer.from([0x02]));
          }
        },
        onerror: (e) => {
          console.error('❌ Gemini error:', e.message);
          ws.send(JSON.stringify({ type: 'error', message: e.message }));
        },
        onclose: () => {
          console.log('📴 Gemini session closed');
          ws.send(JSON.stringify({ type: 'status', message: 'AI session closed.' }));
        },
      }
    });
  } catch (err) {
    console.error('Failed to create Gemini session:', err);
    ws.send(JSON.stringify({ type: 'error', message: 'Could not start session' }));
    ws.close();
    return;
  }
}