import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';

window.CapNative = {
  async capturePhoto() {
    const photo = await Camera.getPhoto({
      quality: 55,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
      width: 1000,
      correctOrientation: true,
      saveToGallery: false,
      allowEditing: false
    });
    return photo.dataUrl || null;
  },
  async gps() {
    try {
      await Geolocation.requestPermissions();
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy || 0) };
    } catch (e) { return null; }
  }
};.github/workflows/build.yml)
