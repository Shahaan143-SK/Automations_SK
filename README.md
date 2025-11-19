# 🎥 Modern Video Transcriber

A modern, full-stack web application for transcribing YouTube videos using AI-powered speech recognition. This project provides a beautiful, responsive interface for downloading videos, extracting audio, and generating accurate transcripts using Groq's Whisper Large v3 Turbo model.

## ✨ Features

### Core Functionality
- **YouTube Video Processing**: Automatically downloads and processes YouTube videos
- **Audio Extraction**: Extracts audio from videos using `yt-dlp`
- **Audio Conversion**: Converts audio to WAV format using `ffmpeg` (mono, 16kHz)
- **AI Transcription**: Leverages Groq's Whisper Large v3 Turbo for high-accuracy transcription
- **Word & Segment Timestamps**: Provides detailed timestamp information for each word and segment

### User Interface
- **Modern Design**: Beautiful gradient-based UI with smooth animations
- **Dark Mode**: Toggle between light and dark themes with persistent preferences
- **Responsive Layout**: Fully responsive design that works on desktop, tablet, and mobile devices
- **Real-time Feedback**: Loading states, progress indicators, and status alerts
- **Export Options**: 
  - Copy to clipboard
  - Download as TXT file
  - Download as PDF (with formatted styling)

## 🏗️ Architecture

### Technology Stack

**Backend:**
- **Flask**: Python web framework for API endpoints
- **yt-dlp**: YouTube video downloading and audio extraction
- **ffmpeg**: Audio format conversion
- **Groq API**: AI-powered speech-to-text transcription

**Frontend:**
- **HTML5/CSS3**: Modern semantic markup and styling
- **Bootstrap 5.3**: Responsive UI framework
- **Bootstrap Icons**: Icon library
- **Vanilla JavaScript**: Client-side interactivity
- **jsPDF**: PDF generation library

### Project Structure

```
Transcriber/
├── app.py                 # Flask application and API endpoints
├── Script.py              # Groq transcription module
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main web interface
├── static/
│   ├── css/
│   │   └── style.css     # Custom styles and themes
│   └── js/
│       └── app.js        # Frontend JavaScript logic
├── downloads/             # Temporary download directory (auto-created)
└── README.md             # This file
```

## 🚀 Getting Started

### Prerequisites

- **Python 3.8+**
- **ffmpeg** installed and accessible in PATH (or set `FFMPEG_BIN` environment variable)
- **Groq API Key** (get one at [console.groq.com](https://console.groq.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Transcriber
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   
   Create a `.env` file or set environment variables:
   ```bash
   # Windows (PowerShell)
   $env:GROQ_API_KEY="your_groq_api_key_here"
   $env:FFMPEG_BIN="C:\path\to\ffmpeg.exe"  # Optional if ffmpeg is in PATH
   
   # macOS/Linux
   export GROQ_API_KEY="your_groq_api_key_here"
   export FFMPEG_BIN="/usr/local/bin/ffmpeg"  # Optional if ffmpeg is in PATH
   ```

   **Note**: If `GROQ_API_KEY` is not set, the application will use a default key (for development only).

5. **Run the application**
   ```bash
   python app.py
   ```

6. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## 📖 Usage

### Web Interface

1. **Enter YouTube URL**: Paste any YouTube video URL in the input field
2. **Transcribe**: Click the "Transcribe Video" button
3. **View Results**: The transcript will appear below with options to:
   - Copy to clipboard
   - Download as TXT
   - Download as PDF

### Command Line Interface

You can also use the transcription script directly:

```bash
python Script.py path/to/audio.wav --prompt "Optional context or spelling hints"
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GROQ_API_KEY` | Your Groq API key | Uses hardcoded key (dev only) |
| `FFMPEG_BIN` | Path to ffmpeg executable | `ffmpeg` (assumes in PATH) |
| `PORT` | Flask server port | `5000` |

### Audio Processing Settings

The application converts audio to:
- **Format**: WAV
- **Channels**: Mono (1 channel)
- **Sample Rate**: 16kHz
- **Model**: whisper-large-v3-turbo
- **Language**: English (configurable in `Script.py`)

## 🎨 Customization

### Styling

Customize the appearance by editing `static/css/style.css`:
- Gradient colors
- Theme colors
- Animation speeds
- Layout spacing

### Transcription Settings

Modify transcription parameters in `Script.py`:
- `language`: Target language (default: "en")
- `temperature`: Model temperature (default: 0.0)
- `prompt`: Context hints for better accuracy

## 🔒 Security Notes

⚠️ **Important**: The default API key in `Script.py` is for development purposes only. For production:

1. Remove the hardcoded API key
2. Always use environment variables
3. Never commit API keys to version control
4. Use a `.gitignore` file to exclude `.env` files

## 🐛 Troubleshooting

### Common Issues

**ffmpeg not found**
- Ensure ffmpeg is installed and in your system PATH
- Or set `FFMPEG_BIN` environment variable to the full path

**YouTube download fails**
- Check your internet connection
- Verify the YouTube URL is valid and accessible
- Some videos may have download restrictions

**Transcription errors**
- Verify your Groq API key is valid
- Check API rate limits
- Ensure audio file is in correct format

**Port already in use**
- Change the port: `set PORT=5001` (Windows) or `export PORT=5001` (macOS/Linux)

## 📊 API Endpoints

### `GET /`
Returns the main web interface.

### `POST /transcribe`
Transcribes a YouTube video.

**Request Body:**
```json
{
  "video_url": "https://www.youtube.com/watch?v=..."
}
```

**Response:**
```json
{
  "success": true,
  "transcript": "Full transcript text...",
  "raw": {
    "text": "...",
    "segments": [...],
    "words": [...]
  }
}
```

## 🧪 RAG Integration

This transcription service can be integrated into RAG (Retrieval-Augmented Generation) workflows:

1. **Knowledge Base Creation**: Transcripts can be stored in vector databases (e.g., Pinecone, Weaviate, ChromaDB)
2. **Embedding Generation**: Use transcript text to generate embeddings
3. **Semantic Search**: Enable querying video content through natural language
4. **Context Retrieval**: Retrieve relevant video segments for LLM context

### Example RAG Workflow

```python
# 1. Transcribe video
transcript = transcribe_video(youtube_url)

# 2. Chunk transcript into segments
chunks = chunk_text(transcript)

# 3. Generate embeddings
embeddings = generate_embeddings(chunks)

# 4. Store in vector database
vector_db.add(embeddings, metadata=chunks)

# 5. Query and retrieve relevant context
results = vector_db.query(user_question)
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- [Groq](https://groq.com/) for providing fast AI inference
- [OpenAI Whisper](https://github.com/openai/whisper) for the transcription model
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) for YouTube downloading
- [FFmpeg](https://ffmpeg.org/) for audio processing

## 📧 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Made with ❤️ using Flask, Groq, and modern web technologies**

