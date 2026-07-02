# FaceFind

FaceFind is a web application that uses AI-powered facial recognition to locate a specific person across a collection of images. Upload a single reference photo of the person you're searching for along with a folder of images, and FaceFind automatically separates matching and non-matching photos.

## Features

- 🔍 Search for a person across hundreds of images
- 🤖 AI facial recognition using InsightFace
- 📂 Upload one reference image and multiple search images
- ✅ Automatically sorts images into:
  - Matches
  - Non-matches
- 📊 Live scan progress updates
- 🌐 Simple Flask web interface
- 💻 CPU compatible (GPU can be added if desired)

---

## How It Works

1. Upload **one clear reference photo** containing only the person you want to find.
2. Upload a collection of photos to search through.
3. FaceFind extracts a facial embedding from the reference image.
4. Every detected face in each search image is compared against the reference embedding.
5. Images are automatically copied into either:
   - **Match Images**
   - **Non-Match Images**

---

## Tech Stack

- Python
- Flask
- InsightFace
- OpenCV
- NumPy
- HTML/CSS/JavaScript

---

## Installation

### Clone the repository

```bash
git clone https://github.com/yourusername/FaceFind.git
cd FaceFind
```

### Create a virtual environment

Windows

```bash
python -m venv venv
venv\Scripts\activate
```

macOS/Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

### Install dependencies

```bash
pip install -r requirements.txt
```

---

## Running the Application

Start the Flask server:

```bash
python app.py
```

Open your browser and navigate to:

```
http://127.0.0.1:5000
```

---

## Project Structure

```
FaceFind/
│
├── app.py                  # Flask application
├── requirements.txt
├── backend/
│   ├── main.py             # Face recognition logic
│   ├── progress.py         # Scan progress tracking
│   └── __init__.py
│
├── static/
│   ├── uploads/
│   │   ├── search-images/
│   │   ├── reference-images/
│   │   ├── match-images/
│   │   └── non-match-images/
│   ├── index.css
│   └── script.js
│
└── templates/
    └── index.html
```

---

## Requirements

- Python 3.10+
- InsightFace
- OpenCV
- NumPy
- Flask
- ONNX Runtime (installed automatically with InsightFace)

---

## Matching Threshold

Face matching uses cosine similarity.

Current threshold:

```python
threshold = 0.45
```

This value can be adjusted in:

```
backend/main.py
```

Higher values reduce false positives but may miss legitimate matches.

---

## Notes

- The reference image should contain **only one face**.
- Images with multiple faces are supported in the search folder.
- Processing time depends on the number and resolution of uploaded images.
- The current implementation uses CPU inference but can be configured for GPU acceleration.

---

## License

This project is licensed under the MIT License.