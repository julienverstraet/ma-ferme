"""Le ballon (images/lieux/petits/ballon.webp) sans son ombre peinte, et l'ombre à part (ballon-ombre.webp) : ainsi elle reste au sol quand il roule (js/parcours.js).
Usage : python3 preparer_ballon.py <dossier Farm>. À relancer après preparer_lieux.py ; sans effet sur un ballon déjà nettoyé."""
import sys
import cv2, numpy as np
from PIL import Image
D = f'{sys.argv[1]}/images/lieux/petits/ballon'; a = np.asarray(Image.open(D + '.webp').convert('RGBA')).copy(); h, l = a.shape[:2]; y, x = np.mgrid[0:h, 0:l].astype(np.float32)
r = np.hypot((x - .5065 * l) / (.267 * l), (y - .4935 * h) / (.2505 * h)); bord = np.clip((1 - r) * .26 * l + .5, 0, 1); a[..., 3] = np.minimum(a[..., 3], bord * 255); Image.fromarray(a).save(D + '.webp', quality=90, method=5)
m = np.zeros((h, l), np.float32); cv2.ellipse(m, (int(.42 * l), int(.655 * h)), (int(.33 * l), int(.088 * h)), 0, 0, 360, .52, -1); m = cv2.GaussianBlur(m, (0, 0), 6); c = np.zeros((h, l), np.float32); cv2.ellipse(c, (int(.50 * l), int(.725 * h)), (int(.15 * l), int(.022 * h)), 0, 0, 360, .5, -1); m = np.maximum(m, cv2.GaussianBlur(c, (0, 0), 4))
o = np.zeros((h, l, 4), np.uint8); o[..., :3] = (48, 32, 16); o[..., 3] = (np.clip(m, 0, 1) * 255).astype(np.uint8); Image.fromarray(o).save(D + '-ombre.webp', quality=80, method=5)
