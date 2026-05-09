# DeepDiabetic AI: Automated Retinal Pathology Detection

![DeepDiabetic AI Banner](docs/screenshots/dashboard_main.png)

## 🚀 Overview
**DeepDiabetic AI** is a professional-grade medical imaging platform designed to detect and classify diabetic eye diseases with high precision. By leveraging state-of-the-art Deep Learning architectures and modern web technologies, it provides ophthalmologists with a rapid, explainable, and reliable diagnostic tool.

---

## ✨ Key Features

### 🔍 Explainable AI (Grad-CAM)
We don't just provide a diagnosis; we show you **why**. Using Gradient-weighted Class Activation Mapping, the system highlights the specific regions in the retinal fundus image that influenced the AI's decision.
![AI Heatmap](docs/screenshots/diagnosis_heatmap.png)

### 📊 Advanced Diagnostics
The platform supports multiple neural architectures for comparative analysis:
- **EfficientNet-B0** (High efficiency & accuracy)
- **VGG-16** (Proven medical imaging baseline)
- **ResNet-152 V2** (Deep residual learning for complex features)

### 📄 Clinical PDF Reporting
Generate professional diagnostic reports instantly. Reports include the fundus image, AI confidence scores, probability distributions, and the Grad-CAM focus map.
![Diagnosis Results](docs/screenshots/diagnosis_results.png)

---

## 🛠️ Tech Stack

### **Backend (AI Core)**
- **Python 3.11**
- **FastAPI** (High-performance asynchronous API)
- **TensorFlow 2.15** (Deep Learning Engine)
- **OpenCV** (Advanced Image Processing)

### **Frontend (UI/UX)**
- **Next.js 16** (App Router & Turbopack)
- **Tailwind CSS** (Premium Design System)
- **Framer Motion** (Smooth Medical Animations)
- **Lucide React** (Professional Medical Iconography)

---

## 📂 Project Architecture
```text
Deep_Dia/
├── api/                # Backend Logic & AI Engines
│   ├── models.py       # Neural Network Management & Grad-CAM
│   └── reports.py      # PDF Report Generation
├── frontend/           # Modern Next.js Application
├── model/              # Pre-trained CNN Weights (HDF5)
├── docs/screenshots/   # System Documentation Gallery
├── main.py             # FastAPI Entry Point
└── requirements_modern.txt
```

---

## ⚙️ Installation & Setup

### **1. Backend Setup**
```bash
# Create and activate virtual environment
python -m venv venv_modern
.\venv_modern\Scripts\activate

# Install dependencies
pip install -r requirements_modern.txt

# Start the API
python main.py
```

### **2. Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```
*Access the dashboard at: http://localhost:3000*

---

## 👨‍💻 Author
**Joginaidu Surla** - AI Developer

---
*Disclaimer: This system is for clinical research and educational purposes only. Always consult a certified ophthalmologist for medical decisions.*
