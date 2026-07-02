from pathlib import Path
import cv2
import os
import numpy as np
from insightface.app import FaceAnalysis
import shutil

from .progress import progress

# model = None

# def init_worker():
#     global model
#     model = FaceAnalysis(name='buffalo_l', providers=['CPUExecutionProvider'])  # Use 'CUDAExecutionProvider' for GPU
#     model.prepare(ctx_id=-1)  # ctx_id=-1 for CPU, 0 for GPU

def get_face_embedding(model, image_path):
    """Extract face embedding from an image"""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")
    
    faces = model.get(img)
    
    return faces

def compare_faces(emb1, emb2, threshold=0.45): # Adjust this threshold according to your usecase.
    """Compare two embeddings using cosine similarity"""
    similarity = np.dot(emb1, emb2) / (np.linalg.norm(emb1) * np.linalg.norm(emb2))
    return similarity, similarity > threshold

# literally slower
# def scan_faces_concurrently(search_image, reference_image_path, match_images_path, non_match_images_path):

#     global model

#     is_match = False
#     status = True

#     reference_photo_path = list(reference_image_path.iterdir())[0]
#     reference_photo_embedding = get_face_embedding(model, reference_photo_path)[0].embedding

#     curr_emb = get_face_embedding(model, search_image)
#     for emb in curr_emb:

#         similarity, in_picture = compare_faces(reference_photo_embedding, emb.embedding)
#         if in_picture:
#             shutil.copy(search_image, match_images_path)
#             is_match = True
#             break

#     if not is_match: 
        
#         shutil.copy(search_image, non_match_images_path)
#         is_match = False

#     return status, is_match 

def scan_faces(search_images_path: Path, reference_images_path: Path, match_images_path: Path, non_match_images_path: Path, model: FaceAnalysis):

    try:

        reference_photo_path = list(reference_images_path.iterdir())[0]
        reference_photo_embedding = get_face_embedding(model, reference_photo_path)[0].embedding
        
        search_images = list(search_images_path.iterdir())

        progress['total'] = len(search_images)

        for i, img in enumerate(search_images):

            curr_emb = get_face_embedding(model, img)
            found = False
            for emb in curr_emb:

                similarity, in_picture = compare_faces(reference_photo_embedding, emb.embedding)
                if in_picture:
                    shutil.copy(img, match_images_path)
                    progress['matches'].append(str(img))
                    found = True
                    break

            if not found: 
                
                shutil.copy(img, non_match_images_path)
                progress['non-matches'].append(str(img))
            
            progress['current'] = i + 1

        progress['status'] = True
    
    except Exception as e:

        print(e)
        return False, []

def check_if_individual_face(model, image_path):

    faces = get_face_embedding(model=model, image_path=image_path)

    if len(faces) > 1: return False
    return True

if __name__ == "__main__":

    static_path = Path("pictures")

    img = cv2.imread(os.path.join(static_path, "Noah4Group0.jpg"))