import { CameraPreview } from '@capacitor-community/camera-preview';
import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { LocalNotifications } from '@capacitor/local-notifications';

let previewOn = false;
async function ensurePerms() {
  try { await Camera.requestPermissions({ permissions: ['camera'] }); } catch (e) {}
  try { await Geolocation.requestPermissions(); } catch (e) {}
}
window.CapNative = {
  async startPreview() {
    await ensurePerms();
    try {
      await CameraPreview.start({ position: 'rear', toBack: true, disableAudio: true, lockAndroidOrientation: true, storeToFile: false });
      previewOn = true; return true;
    } catch (e) { previewOn = false; return false; }
  },
  async sample() {
    try { const r = await CameraPreview.captureSample({ quality: 60 }); return 'data:image/jpeg;base64,' + r.value; }
    catch (e) { return null; }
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
  },
  async saveShare(name, text) {
    try {
      const res = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, url: res.uri, dialogTitle: 'Save or share report' });
      return true;
    } catch (e) { return false; }
  },
  async saveShareB64(name, b64) {
    try {
      const res = await Filesystem.writeFile({ path: name, data: b64, directory: Directory.Cache });
      await Share.share({ title: name, url: res.uri, dialogTitle: 'Save or share report' });
      return true;
    } catch (e) { return false; }
  },
  async notifyPerms() {
    try { const r = await LocalNotifications.requestPermissions(); return r.display === 'granted'; }
    catch (e) { return false; }
  },
  async scheduleLocal(items) {
    try {
      await LocalNotifications.schedule({ notifications: items.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.at), allowWhileIdle: true } })) });
      return true;
    } catch (e) { return false; }
  },
  async cancelLocal(ids) {
    try { await LocalNotifications.cancel({ notifications: ids.map(id => ({ id })) }); return true; }
    catch (e) { return false; }
  },
  async notifyNow(id, title, body) {
    try {
      await LocalNotifications.schedule({ notifications: [{ id, title, body, schedule: { at: new Date(Date.now() + 400) } }] });
      return true;
    } catch (e) { return false; }
  }
};
