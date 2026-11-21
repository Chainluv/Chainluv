import cv2, numpy as np, mediapipe as mp, sys
from mediapipe.tasks.python import vision, BaseOptions
V=sys.argv[1]
cap=cv2.VideoCapture(V)
W,H=540,960
pose=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
  base_options=BaseOptions(model_asset_path='models/pose.task'),running_mode=vision.RunningMode.VIDEO,
  output_segmentation_masks=True,num_poses=1))
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
  base_options=BaseOptions(model_asset_path='models/seg.tflite'),running_mode=vision.RunningMode.VIDEO,output_confidence_masks=True))
frames=[];masks=[];lms=[];i=0
while True:
  ok,f=cap.read()
  if not ok: break
  if f.shape[1]>f.shape[0]: f=cv2.rotate(f,cv2.ROTATE_90_CLOCKWISE)
  f=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA)
  img=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB))
  t=int(i*1000/30)
  r=pose.detect_for_video(img,t)
  s=seg.segment_for_video(img,t)
  bg=s.confidence_masks[0].numpy_view()
  m=1-bg
  if r.segmentation_masks: m=np.maximum(m*0.6, r.segmentation_masks[0].numpy_view())*(m>0.15)
  masks.append((np.clip(m,0,1)*255).astype(np.uint8))
  lms.append(np.array([[p.x,p.y,p.visibility] for p in r.pose_landmarks[0]]) if r.pose_landmarks else np.full((33,3),np.nan))
  frames.append(f);i+=1
np.savez_compressed('data.npz',frames=np.array(frames),masks=np.array(masks),lms=np.array(lms))
print(i, np.isnan(np.array(lms)[:,0,0]).sum(),'missing')
