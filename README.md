# Rock Art Analysis - Requirements & Setup Guide

## 📋 Project Structure

```
rock-art-analysis/
├── config.py                 # Centralized configuration
├── core_database.py          # Database operations
├── core_models.py            # ML models management
├── core_preprocessing.py     # Image preprocessing & segmentation
├── core_search.py            # Similarity search & FAISS
├── utils_helpers.py          # Utility functions
├── app_streamlit.py          # Streamlit GUI
├── requirements.txt          # Python dependencies
├── README.md                 # Documentation
├── .env                      # Environment variables (create locally)
├── .gitignore               # Git ignore file
├── data/
│   ├── raw/                 # Raw input images
│   ├── processed/           # Preprocessed images
│   └── shapes/              # Segmented shapes
├── models/                  # Trained models
│   ├── classifier_model.h5
│   └── label_to_idx.json
├── logs/                    # Application logs
└── exports/                 # Exported datasets
```

## 🚀 Installation

### Prerequisites
- Python 3.8+
- pip (Python package manager)
- CUDA 11.0+ (optional, for GPU acceleration)

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd rock-art-analysis
```

### Step 2: Create Virtual Environment
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Configuration
Create a `.env` file in the project root:
```
APP_ENV=production
DB_PATH=rock_art_analysis.db
LOG_LEVEL=INFO
```

### Step 5: Run Application
```bash
streamlit run app_streamlit.py
```

The application will be available at `http://localhost:8501`

## 📦 Requirements.txt

```
# Core
streamlit==1.28.0
python-dotenv==1.0.0

# Data Processing
numpy==1.24.3
pandas==2.0.3
Pillow==10.0.0
opencv-python==4.8.1.78
scikit-image==0.21.0

# Machine Learning
tensorflow==2.13.0
tensorflow-io==0.33.0
scikit-learn==1.3.0
faiss-cpu==1.7.4  # Use faiss-gpu for GPU acceleration

# Visualization
plotly==5.17.0
matplotlib==3.7.2
seaborn==0.12.2

# Database
SQLAlchemy==2.0.21

# Utilities
tqdm==4.66.1
pyyaml==6.0
requests==2.31.0

# Development
pytest==7.4.0
black==23.9.1
flake8==6.1.0
mypy==1.5.0
jupyter==1.0.0
```

## 🔧 Configuration Guide

### config.py

All settings are centralized in `config.py`. Modify as needed:

#### Database Settings
```python
CONFIG.database.db_path = "rock_art_analysis.db"
CONFIG.database.connection_timeout = 30.0
```

#### Model Settings
```python
CONFIG.model.embedding_model_name = "efficientnet_b0"
CONFIG.model.image_size = 128
CONFIG.model.num_epochs = 10
CONFIG.model.batch_size = 16
CONFIG.model.learning_rate = 0.001
```

#### Preprocessing Settings
```python
CONFIG.preprocessing.target_size = (512, 512)
CONFIG.preprocessing.apply_clahe = True
CONFIG.preprocessing.compress_quality = 85
```

#### Path Settings
```python
CONFIG.paths.raw_dir = "data/raw"
CONFIG.paths.processed_dir = "data/processed"
CONFIG.paths.shapes_dir = "data/shapes"
CONFIG.paths.models_dir = "models"
```

## 🏃 Usage Guide

### 1. Upload & Process Images
- Navigate to "Upload & Process" tab
- Upload raw archaeological images
- Images are preprocessed and optimized

### 2. Segment & Embed
- Select processed images
- Extract individual shapes using contour detection
- Generate embeddings for each shape

### 3. Batch Labeling
- View unlabeled shapes in a grid
- Select multiple shapes
- Apply consistent labels in batches

### 4. Similarity Search
- Upload a shape image
- Find similar shapes in the database
- Explore pattern variations

### 5. Train Model
- Ensure labeled shapes exist
- Configure training parameters (epochs, batch size)
- Model is saved after training

### 6. Predict Labels
- Upload new shapes
- Use trained model for prediction
- View confidence scores

### 7. Export Dataset
- Export as ZIP (images + metadata)
- Export as CSV (metadata only)
- Export in COCO format (for detection tasks)

## 🔍 API Usage Examples

### Using Database Manager
```python
from core_database import DatabaseManager

db = DatabaseManager()

# Insert shape
db.insert_shape("shape_001", "/path/to/shape.png")

# Get unlabeled shapes
unlabeled = db.get_unlabeled_shapes()

# Update label
db.update_label("shape_001", "animal", confidence=0.95)

# Get statistics
stats = db.get_statistics()
```

### Using Models
```python
from core_models import EmbeddingGenerator, Predictor

# Generate embeddings
gen = EmbeddingGenerator()
embedding = gen.generate_embedding(image_array)

# Predict
predictor = Predictor("models/classifier_model.h5", "models/label_to_idx.json")
label, confidence = predictor.predict(embedding)
```

### Using Preprocessing
```python
from core_preprocessing import ImagePreprocessor, ShapeSegmenter

# Preprocess image
preprocessor = ImagePreprocessor()
processed_path = preprocessor.preprocess_image("raw_image.jpg")

# Segment shapes
segmenter = ShapeSegmenter()
shapes = segmenter.segment_shapes(processed_path)
```

### Using Search
```python
from core_search import SimilaritySearcher

# Create and search index
searcher = SimilaritySearcher()
searcher.create_index(embeddings_array, shape_ids)
results = searcher.search(query_embedding, k=10)
```

## 📊 Performance Tips

### 1. GPU Acceleration
```bash
# Install GPU version of FAISS
pip install faiss-gpu
```

### 2. Batch Processing
- Process multiple images at once
- Use batch_generate_embeddings for efficiency

### 3. Index Caching
- Enable embedding caching in config
- Load and save FAISS indices

### 4. Memory Management
```python
# Clear model cache when not needed
model_manager.clear_cache()

# Clear embedding cache
embedding_store.clear_cache()
```

### 5. Image Compression
- Adjust compress_quality in config (default: 85)
- Reduce image size for faster processing

## 🐛 Troubleshooting

### Issue: CUDA Out of Memory
**Solution:**
```python
# Reduce batch size in config
CONFIG.model.batch_size = 8
```

### Issue: Slow Shape Segmentation
**Solution:**
```python
# Increase min_object_size to skip small noise
CONFIG.segmentation.min_object_size = 100
```

### Issue: Low Model Accuracy
**Solution:**
1. Increase number of labeled shapes
2. Increase number of epochs
3. Try different learning rate
4. Use data augmentation

### Issue: Database Locked
**Solution:**
```python
# Ensure proper connection closure
with db_manager.get_connection() as conn:
    # operations
    pass  # Connection auto-closes
```

## 🧪 Testing

Run tests with pytest:
```bash
pytest tests/ -v
```

## 📝 Logging

Logs are saved to `logs/app.log`:
```bash
tail -f logs/app.log
```

Change log level in .env:
```
LOG_LEVEL=DEBUG  # For detailed logs
```

## 🔐 Security Notes

- Never commit `.env` or `rock_art_analysis.db` to git
- Use `.gitignore` to exclude sensitive files
- Validate all user inputs
- Sanitize file paths

## 🚀 Deployment

### Docker Deployment
```dockerfile
FROM python:3.10-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 8501
CMD ["streamlit", "run", "app_streamlit.py"]
```

Build and run:
```bash
docker build -t rock-art-analysis .
docker run -p 8501:8501 rock-art-analysis
```

### Streamlit Cloud Deployment
1. Push code to GitHub
2. Connect repository to Streamlit Cloud
3. Streamlit automatically deploys on push

## 📖 Additional Resources

- [TensorFlow Documentation](https://www.tensorflow.org/)
- [Streamlit Documentation](https://docs.streamlit.io/)
- [FAISS Documentation](https://faiss.ai/)
- [OpenCV Documentation](https://docs.opencv.org/)

## 📞 Support

For issues and questions:
1. Check logs in `logs/app.log`
2. Enable DEBUG logging
3. Review configuration in `config.py`
4. Check GitHub issues

## 📄 License

This project is licensed under MIT License. See LICENSE file for details.

## 🙏 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Last Updated:** 2024
**Version:** 2.0
