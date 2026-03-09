# Deep Diabetic Eye Disease Identification System

## Project Overview

This project is an AI-powered web application designed to identify and classify diabetic eye diseases using deep learning techniques. The system leverages state-of-the-art convolutional neural networks to analyze retinal images and detect various diabetic eye conditions, helping in early diagnosis and treatment planning.

### The Problem

Diabetic eye diseases are a leading cause of vision loss and blindness worldwide. Early detection is crucial for effective treatment, but manual screening by ophthalmologists is time-consuming and requires specialized expertise. This automated system aims to assist healthcare professionals by providing quick, accurate preliminary diagnoses.

### The Solution

Our system uses three powerful deep learning models (EfficientNetB0-based CNN, VGG16, and ResNet152V2) to classify retinal images into four categories:

- **Cataract** - Clouding of the eye's lens
- **DME (Diabetic Macular Edema)** - Swelling in the macula region
- **DR (Diabetic Retinopathy)** - Damage to blood vessels in the retina
- **Glaucoma** - Optic nerve damage

The web-based interface allows users to upload retinal images and receive instant predictions, making it accessible to healthcare facilities with limited resources.

## Technical Stack

- **Backend Framework**: Django 2.1.7
- **Deep Learning**: TensorFlow 1.14.0, Keras 2.3.1
- **Image Processing**: OpenCV 4.1.1.26
- **Data Analysis**: NumPy 1.21.6, Pandas 1.3.5, Scikit-learn 1.0.2
- **Visualization**: Matplotlib 3.1.1, Seaborn 0.10.1
- **Database**: SQLite (Django default)

## System Requirements

- **Python Version**: 3.7.x (Required)
- **Operating System**: Windows/Linux/macOS
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: At least 2GB free space

## Installation Guide

### Step 1: Install Python 3.7

Download and install Python 3.7 from [python.org](https://www.python.org/downloads/)

Verify installation:
```bash
python --version
```

### Step 2: Create Virtual Environment

Navigate to the project directory and create a virtual environment:

```bash
# Using Python 3.7 specifically
py -3.7 -m venv venv
```

### Step 3: Activate Virtual Environment

**Windows (PowerShell):**
```powershell
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**
```cmd
venv\Scripts\activate.bat
```

**Linux/macOS:**
```bash
source venv/bin/activate
```

### Step 4: Install Dependencies

Install all required packages:

```bash
pip install -r requirements.txt
```

Or install individually:
```bash
pip install numpy==1.21.6
pip install pandas==1.3.5
pip install matplotlib==3.1.1
pip install Keras==2.3.1
pip install tensorflow==1.14.0
pip install h5py==2.10.0
pip install protobuf==3.16.0
pip install scikit-learn==1.0.2
pip install PyMySQL==0.9.3
pip install Django==2.1.7
pip install seaborn==0.10.1
pip install opencv-python==4.1.1.26
pip install opencv-contrib-python==4.3.0.36
pip install efficientnet==1.0.0
```

### Step 5: Setup Database

Create database tables:

```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 6: Run the Application

Start the development server:

```bash
python manage.py runserver
```

Or use the provided batch file (Windows):
```bash
.\run.bat
```

### Step 7: Access the Application

Open your web browser and navigate to:
```
http://127.0.0.1:8000/
```

## Project Structure

```
9_DEEPDIABETIC_IDENTIFICATIoN_SYSTEM/
│
├── Dataset/                    # Training dataset (4 disease categories)
│   ├── Cataract/
│   ├── DME/
│   ├── DR/
│   └── Glaucoma/
│
├── model/                      # Pre-trained model weights
│   ├── efficient_weights.hdf5  # EfficientNet-based CNN weights
│   ├── vgg_weights.hdf5        # VGG16 model weights
│   ├── resnet_weights.hdf5     # ResNet152V2 model weights
│   ├── data.npy                # Preprocessed train/test data
│   └── metric.npy              # Model performance metrics
│
├── testImages/                 # Sample images for testing (0.jpg - 7.jpg)
│
├── Diabetic/                   # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── DiabeticApp/                # Main Django application
│   ├── models.py               # Database models
│   ├── views.py                # Application logic
│   ├── urls.py                 # URL routing
│   ├── templates/              # HTML templates
│   └── static/                 # Static files (CSS, JS, images)
│
├── manage.py                   # Django management script
├── requirements.txt            # Python dependencies
├── run.bat                     # Quick start script (Windows)
├── db.sqlite3                  # SQLite database
└── README.md                   # This file
```

## Usage Guide

### 1. Register a New Account
- Click on "Register" from the homepage
- Fill in your details (username, password, contact, email, address)
- Submit the registration form

### 2. Login
- Enter your username and password
- Click "Login" to access the dashboard

### 3. Explore Dataset Information
- Click "Load Dataset" to view available disease categories
- Click "Process Data" to see train/test split details

### 4. View Model Performance
- Click "Run ML Algorithms" to see:
  - Accuracy, Precision, Recall, and F-Score for all three models
  - Confusion matrices for each model

### 5. Predict Eye Disease
- Click "Predict Disease"
- Upload a retinal image (use samples from `testImages/` folder)
- View the prediction result with disease classification

## Model Performance

The system uses three deep learning models:

1. **EfficientNetB0-based CNN**: Custom CNN architecture optimized for speed
2. **VGG16**: Transfer learning with VGG16 backbone
3. **ResNet152V2**: Deep residual network for high accuracy

All models are pre-trained and ready to use. No training is required.

## Features

✅ User registration and authentication  
✅ Dataset visualization and statistics  
✅ Multi-model comparison (3 CNN architectures)  
✅ Real-time disease prediction from uploaded images  
✅ Performance metrics and confusion matrices  
✅ User-friendly web interface  
✅ Pre-trained models included (no training needed)  

## Troubleshooting

### Issue: "Module not found" errors
**Solution**: Ensure virtual environment is activated and all dependencies are installed

### Issue: Server won't start
**Solution**: Check if port 8000 is available or use: `python manage.py runserver 8080`

### Issue: Database errors
**Solution**: Run migrations again:
```bash
python manage.py makemigrations
python manage.py migrate
```

### Issue: Image upload fails
**Solution**: Ensure `DiabeticApp/static/` directory exists and has write permissions

## Notes

- The system uses SQLite database (no MySQL setup required)
- Pre-trained models are included in the `model/` directory
- Sample test images are provided in `testImages/` folder
- The application runs on localhost by default (127.0.0.1:8000)

## Future Enhancements

- Add more disease categories
- Implement real-time camera capture
- Generate detailed medical reports
- Multi-language support
- Mobile application version
- Cloud deployment

## License

This project is for educational and research purposes.

## Contact

For questions or support, please contact the development team.

---

**Developed with ❤️ for better healthcare through AI**
