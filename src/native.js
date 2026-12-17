import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

window.CapNative = {
  async requestCam() {
    try { await Camera.requestPermissions({ permissions: ['camera'] }); } catch (e) {}
    try { await Geolocation.requestPermissions(); } catch (e) {}
  },
  async gps() {
    try {
      await Geolocation.requestPermissions();
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy || 0) };
    } catch (e) { return null; }
  },
  async saveShare(name, text) {
    try {
      const res = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, url: res.uri, dialogTitle: 'Save or share report' });
      return true;
    } catch (e) { return false; }
  }
};
