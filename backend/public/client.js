document.addEventListener('DOMContentLoaded', () => {
    const micButton = document.getElementById('mic-button');
    const micIcon = document.getElementById('mic-icon');
    const stopIcon = document.getElementById('stop-icon');
    const chatMessages = document.getElementById('chat-messages');

    let isRecording = false;
    let mediaRecorder;
    let audioChunks = [];
    let audioQueue = [];
    let isPlaying = false;
    let ws;

    // Function to append messages to the chat log
    function appendMessage(text, isUser = false) {
        const p = document.createElement('p');
        p.className = `p-2 rounded-lg max-w-xs ${isUser ? 'bg-blue-500 text-white self-end' : 'bg-gray-200 text-gray-800 self-start'}`;
        p.textContent = text;
        chatMessages.appendChild(p);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Scroll to the bottom
    }

    // Function to play audio from the queue
    function playNextAudio() {
        if (audioQueue.length > 0 && !isPlaying) {
            isPlaying = true;
            const audioBlob = audioQueue.shift();
            const url = URL.createObjectURL(audioBlob);
            const audio = new Audio(url);
            audio.onended = () => {
                isPlaying = false;
                playNextAudio();
            };
            audio.play();
        }
    }

    micButton.addEventListener('click', async () => {
        if (!isRecording) {
            // Start recording
            try {
                // Connect to the WebSocket server
                ws = new WebSocket(`ws://localhost:3000`);
                ws.onopen = () => {
                    console.log('WebSocket connected.');
                    isRecording = true;
                    micButton.classList.add('bg-red-800');
                    micIcon.classList.add('hidden');
                    stopIcon.classList.remove('hidden');
                    chatMessages.innerHTML = ''; // Clear previous messages
                    appendMessage("Recording...", true);
                };

                ws.onmessage = (event) => {
                    // This is the AI's audio response
                    const audioBlob = new Blob([event.data], { type: 'audio/mpeg' });
                    audioQueue.push(audioBlob);
                    playNextAudio(); // Start playing if not already
                };

                ws.onclose = () => {
                    console.log('WebSocket disconnected.');
                    isRecording = false;
                    micButton.classList.remove('bg-red-800');
                    micIcon.classList.remove('hidden');
                    stopIcon.classList.add('hidden');
                    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                        mediaRecorder.stop();
                    }
                };

                ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    appendMessage("Connection error. Please try again.", false);
                    if (ws) ws.close();
                };

                // Get microphone access
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });

                mediaRecorder.ondataavailable = (event) => {
                    if (ws && ws.readyState === WebSocket.OPEN) {
                        // Send audio data chunks to the backend
                        ws.send(event.data);
                    }
                };

                mediaRecorder.start(1000); // Send data every 1000ms
            } catch (error) {
                console.error('Error starting recording:', error);
                appendMessage("Microphone access denied. Please allow access.", false);
            }
        } else {
            // Stop recording
            if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.stop();
            }
            if (ws) {
                ws.close();
            }
            isRecording = false;
            micButton.classList.remove('bg-red-800');
            micIcon.classList.remove('hidden');
            stopIcon.classList.add('hidden');
            appendMessage("Recording stopped.", true);
        }
    });
});