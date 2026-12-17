import { CameraPreview } from '@capacitor-community/camera-preview';
import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';

let previewOn = false;

async function ensurePerms() {
  try { await Camera.requestPermissions({ permissions: ['camera'] }); } catch (e) {}
  try { await Geolocation.requestPermissions(); } catch (e) {}
}

window.CapNative = {
  async startPreview() {
    await ensurePerms();
    try {
      await CameraPreview.start({
        position: 'rear',
        toBack: true,
        disableAudio: true,
        lockAndroidOrientation: true,
        storeToFile: false
      });
      previewOn = true;
      return true;
    } catch (e) { previewOn = false; return false; }
  },
  async sample() {
    try {
      const r = await CameraPreview.captureSample({ quality: 60 });
      return 'data:image/jpeg;base64,' + r.value;
    } catch (e) { return null; }
  },
  async stopPreview() {
    if (!previewOn) return;
    try { await CameraPreview.stop(); } catch (e) {}
    previewOn = false;
  },
  async gps() {
    try {
      await Geolocation.requestPermissions();
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy || 0) };
    } catch (e) { return null; }
  }
};
