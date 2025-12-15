# 🎯 QUICK REFERENCE CARD

## Installation
```bash
python -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate  # Windows
pip install -r requirements.txt
streamlit run app_streamlit.py
```

## Folder Structure
```
├── config.py                    ← Configuration management
├── core_database.py             ← DB operations
├── core_models.py               ← ML & embeddings
├── core_preprocessing.py        ← Image processing
├── core_search.py               ← Similarity search
├── utils_helpers.py             ← Utilities
├── app_streamlit.py             ← Streamlit UI
├── requirements.txt             ← Dependencies
├── data/
│   ├── raw/                     ← Raw images
│   ├── processed/               ← Preprocessed images
│   └── shapes/                  ← Extracted shapes
├── models/
│   ├── classifier_model.h5      ← Trained model
│   └── label_to_idx.json        ← Label mapping
└── logs/
    └── app.log                  ← Application logs
```

## Core Classes Reference

### DatabaseManager
```python
from core_database import DatabaseManager

db = DatabaseManager()

# Insert shape
db.insert_shape(shape_id, path, embedding, label="unlabeled")

# Get shapes
unlabeled = db.get_unlabeled_shapes()
by_label = db.get_shapes_by_label("animal")

# Update labels
db.update_label(shape_id, "animal", confidence=0.95)
count = db.batch_update_labels({"id1": "animal", "id2": "symbol"})

# Delete
db.delete_shape(shape_id)
db.delete_all_shapes()

# Statistics
stats = db.get_statistics()
history = db.get_operation_history()
```

### ModelManager (Singleton)
```python
from core_models import ModelManager

manager = ModelManager()

# Get embedding model (cached)
embedding_model = manager.get_embedding_model()

# Get classifier
classifier = manager.get_classifier_model(num_classes=5)

# Load pretrained
model = manager.load_pretrained_classifier("models/model.h5")

# Cache info
info = manager.get_cache_info()
manager.clear_cache()
```

### EmbeddingGenerator
```python
from core_models import EmbeddingGenerator

gen = EmbeddingGenerator()

# Single embedding
embedding = gen.generate_embedding(image_array)

# Batch embeddings
embeddings = gen.batch_generate_embeddings([img1, img2, img3])
```

### ClassifierTrainer
```python
from core_models import ClassifierTrainer

trainer = ClassifierTrainer()

# Train
history = trainer.train(X_train, y_train, 
                       epochs=10, batch_size=16)

# Evaluate
metrics = trainer.evaluate(X_test, y_test)

# Save
trainer.save_model("models/model.h5")
```

### Predictor
```python
from core_models import Predictor

predictor = Predictor("models/model.h5", "models/label_to_idx.json")

# Single prediction
label, confidence = predictor.predict(embedding)

# Batch predictions
results = predictor.batch_predict(embeddings_array)
```

### ImagePreprocessor
```python
from core_preprocessing import ImagePreprocessor

preprocessor = ImagePreprocessor()

# Preprocess image
processed_path = preprocessor.preprocess_image("raw.jpg")

# Load as array
img_array = preprocessor.load_image_array("image.jpg")
```

### ShapeSegmenter
```python
from core_preprocessing import ShapeSegmenter

segmenter = ShapeSegmenter()

# Segment shapes
shapes = segmenter.segment_shapes(image_path)
# Returns: [(shape_id, shape_path), ...]

# Batch segment
all_shapes = segmenter.batch_segment(image_paths)
```

### SimilaritySearcher
```python
from core_search import SimilaritySearcher

searcher = SimilaritySearcher()

# Create index
searcher.create_index(embeddings_array, shape_ids)

# Search
results = searcher.search(query_embedding, k=10)
# Returns: [(shape_id, distance), ...]

# Batch search
all_results = searcher.batch_search(query_embeddings)

# Persist
searcher.save_index("faiss.index")
searcher.load_index("faiss.index")
```

## Configuration Examples

### Modify Settings
```python
from config import CONFIG

# Change database path
CONFIG.database.db_path = "custom.db"

# Change model parameters
CONFIG.model.num_epochs = 20
CONFIG.model.batch_size = 32
CONFIG.model.learning_rate = 0.0005

# Change preprocessing
CONFIG.preprocessing.target_size = (256, 256)
CONFIG.preprocessing.compress_quality = 90

# Change paths
CONFIG.paths.raw_dir = "custom/raw"
CONFIG.paths.models_dir = "custom/models"
```

## Data Export Examples

### Export Dataset
```python
from utils_helpers import DataExporter
from core_database import DatabaseManager

db = DatabaseManager()

# ZIP export
DataExporter.export_as_zip(db, "data/shapes", "dataset.zip")

# CSV export
DataExporter.export_as_csv(db, "metadata.csv")

# COCO format
DataExporter.export_as_coco(db, "data/shapes", "dataset_coco.json")
```

## Logging Examples

### Setup and Use Logging
```python
import logging
from utils_helpers import LoggingSetup

# Setup
logger = LoggingSetup.setup_logging(log_level="DEBUG")

# Use
logger.info("Starting process...")
logger.debug("Debug information")
logger.warning("Warning message")
logger.error("Error occurred!")
```

## Utility Functions

### Input Validation
```python
from utils_helpers import ValidationHelper

ValidationHelper.validate_label("MyLabel")           # True/False
ValidationHelper.validate_image_file("image.jpg")   # True/False
ValidationHelper.validate_embedding(embedding)      # True/False
```

### File Management
```python
from utils_helpers import FileManager

# Directory operations
FileManager.cleanup_directory("logs/")
size = FileManager.get_directory_size("data/shapes")
FileManager.format_size(size)  # "1.23 MB"
```

### Metrics
```python
from utils_helpers import MetricsCalculator

accuracy = MetricsCalculator.calculate_accuracy(y_true, y_pred)
precision = MetricsCalculator.calculate_precision(y_true, y_pred, "animal")
recall = MetricsCalculator.calculate_recall(y_true, y_pred, "animal")
```

## Common Workflows

### Workflow 1: Process Images
```python
from core_preprocessing import ImagePreprocessor, ShapeSegmenter
from core_models import EmbeddingGenerator
from core_database import DatabaseManager

preprocessor = ImagePreprocessor()
segmenter = ShapeSegmenter()
gen = EmbeddingGenerator()
db = DatabaseManager()

# Process image
processed_path = preprocessor.preprocess_image("raw.jpg")

# Segment
shapes = segmenter.segment_shapes(processed_path)

# Generate embeddings and store
for shape_id, shape_path in shapes:
    img = preprocessor.load_image_array(shape_path)
    embedding = gen.generate_embedding(img)
    db.insert_shape(shape_id, shape_path, embedding.tobytes())
```

### Workflow 2: Train Model
```python
from core_database import DatabaseManager
from core_models import ClassifierTrainer, EmbeddingGenerator
import numpy as np

db = DatabaseManager()
gen = EmbeddingGenerator()
trainer = ClassifierTrainer()

# Load labeled data
with db.get_connection() as conn:
    cursor = conn.cursor()
    cursor.execute("SELECT embedding, label FROM shapes WHERE label != 'unlabeled'")
    rows = cursor.fetchall()

# Prepare
X = np.array([np.frombuffer(row[0], dtype=np.float32) for row in rows])
y = np.array([row[1] for row in rows])

# Train
trainer.train(X, y, epochs=10)
trainer.save_model("models/model.h5")
```

### Workflow 3: Search & Label
```python
from core_search import SimilaritySearcher
from core_database import DatabaseManager

searcher = SimilaritySearcher()
db = DatabaseManager()

# Load embeddings
with db.get_connection() as conn:
    cursor = conn.cursor()
    cursor.execute("SELECT id, embedding FROM shapes")
    rows = cursor.fetchall()

embeddings = np.array([np.frombuffer(row[1], dtype=np.float32) for row in rows])
ids = [row[0] for row in rows]

# Create index
searcher.create_index(embeddings, ids)

# Search for similar
results = searcher.search(query_embedding, k=5)

# Label results
for shape_id, distance in results:
    db.update_label(shape_id, "animal", confidence=0.9)
```

## Environment Variables
```bash
# .env file
APP_ENV=production
DB_PATH=rock_art_analysis.db
LOG_LEVEL=INFO
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| ModuleNotFoundError | Ensure all core_*.py files in same directory |
| Database locked | Use context manager: `with db.get_connection()` |
| Model not found | Check models/ directory exists |
| CUDA out of memory | Reduce batch_size in config |
| Slow segmentation | Increase min_object_size in config |
| Import errors | Run `pip install -r requirements.txt` |

## Performance Tips

1. **Model Caching** - Singleton pattern = 30x faster 2nd load
2. **Batch Processing** - Process multiple images together
3. **Index Caching** - Save/load FAISS index
4. **Image Compression** - Adjust quality setting
5. **GPU Support** - Install faiss-gpu instead of faiss-cpu

## Environment Setup

### Development
```bash
export APP_ENV=development
export LOG_LEVEL=DEBUG
```

### Production
```bash
export APP_ENV=production
export LOG_LEVEL=INFO
```

### Testing
```bash
export APP_ENV=testing
pytest tests/
```

## Key Statistics

- **Total Files:** 11
- **Core Modules:** 6
- **Classes:** 20+
- **Functions:** 100+
- **Lines of Code:** 2,500+
- **Documentation:** Comprehensive

## Support Resources

- **README.md** - Full setup guide
- **MIGRATION_GUIDE.md** - Migration steps
- **Code Docstrings** - Function details
- **Type Hints** - Parameter types
- **Error Messages** - Debug help

---

**Quick Start:** `streamlit run app_streamlit.py`

**More Help:** See README.md and code docstrings
