import { db } from "../../firebase/config";
import { IDeviceRepository, Device } from "../interfaces/IDeviceRepository";

export class FirebaseDeviceRepository implements IDeviceRepository {
  private collection = db.collection("devices");

  async create(deviceId: string): Promise<Device> {
    const now = new Date();
    const docRef = this.collection.doc();

    const device: Device = {
      id: docRef.id,
      device_id: deviceId,
      created_at: now.toISOString(),
    };

    await docRef.set({
      device_id: deviceId,
      created_at: now,
    });

    return device;
  }

  async findByDeviceId(deviceId: string): Promise<Device | null> {
    const snapshot = await this.collection
      .where("device_id", "==", deviceId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    return {
      id: doc.id,
      device_id: data.device_id,
      created_at: data.created_at.toDate().toISOString(),
    };
  }

  async exists(deviceId: string): Promise<boolean> {
    const device = await this.findByDeviceId(deviceId);
    return device !== null;
  }
}
