import os
from PIL import Image
import io
from werkzeug.utils import secure_filename
import uuid

class ImageService:
    def __init__(self):
        self.max_size_mb = int(os.getenv('MAX_IMAGE_SIZE_MB', 5))
        self.allowed_extensions = {'jpg', 'jpeg', 'png', 'webp'}
        self.max_pixels = 89478485  # Pillow's default limit

    def validate_image(self, file):
        """Validate image file"""
        # Check file size
        if file.content_length > self.max_size_mb * 1024 * 1024:
            return False, f"File size exceeds {self.max_size_mb}MB limit"

        # Check file extension
        filename = file.filename.lower()
        if '.' not in filename:
            return False, "Invalid file format"

        ext = filename.rsplit('.', 1)[1]
        if ext not in self.allowed_extensions:
            return False, f"Unsupported file format. Allowed: {', '.join(self.allowed_extensions)}"

        return True, "Valid"

    def process_image(self, file):
        """Process and optimize image"""
        try:
            # Open image
            img = Image.open(file.stream)

            # Check for decompression bombs
            if img.size[0] * img.size[1] > self.max_pixels:
                return None, "Image dimensions too large"

            # Convert to RGB if necessary
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGB')

            # Resize if too large
            max_dimension = 1024
            if img.size[0] > max_dimension or img.size[1] > max_dimension:
                img.thumbnail((max_dimension, max_dimension), Image.Resampling.LANCZOS)

            # Remove EXIF data
            img.info.pop('exif', None)

            # Save to bytes
            output = io.BytesIO()
            img.save(output, format='JPEG', quality=85, optimize=True)
            image_data = output.getvalue()

            return image_data, None

        except Exception as e:
            return None, f"Failed to process image: {str(e)}"

    def save_temp_image(self, image_data, filename=None):
        """Save image temporarily"""
        if not filename:
            filename = f"{uuid.uuid4().hex}.jpg"

        temp_dir = os.path.join(os.getcwd(), 'temp')
        os.makedirs(temp_dir, exist_ok=True)

        filepath = os.path.join(temp_dir, filename)
        with open(filepath, 'wb') as f:
            f.write(image_data)

        return filepath

    def cleanup_temp_image(self, filepath):
        """Remove temporary image"""
        try:
            if os.path.exists(filepath):
                os.remove(filepath)
        except Exception:
            pass

    def get_image_info(self, image_data):
        """Get image dimensions and metadata"""
        try:
            img = Image.open(io.BytesIO(image_data))
            return {
                'width': img.size[0],
                'height': img.size[1],
                'format': img.format,
                'mode': img.mode
            }
        except Exception:
            return None
