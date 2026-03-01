import { db } from "../../firebase/config";
import admin from "firebase-admin";
import {
  IRoomMemberRepository,
  RoomMember,
  CreateMemberDTO,
  UpdateMemberDTO,
} from "../interfaces/IRoomMemberRepository";

export class FirebaseRoomMemberRepository implements IRoomMemberRepository {
  private getMembersCollection(roomId: string) {
    return db.collection("rooms").doc(roomId).collection("members");
  }

  async create(data: CreateMemberDTO): Promise<RoomMember> {
    const now = new Date();
    const membersCollection = this.getMembersCollection(data.roomId);

    // Use device_id as document ID for easy lookup
    const docRef = membersCollection.doc(data.deviceId);

    const memberData = {
      device_id: data.deviceId,
      room_id: data.roomId,
      display_name: data.displayName || null,
      score: data.score || 0,
      joined_at: now,
    };

    await docRef.set(memberData);

    return {
      device_id: memberData.device_id,
      room_id: memberData.room_id,
      display_name: memberData.display_name,
      score: memberData.score,
      joined_at: now.toISOString(),
    };
  }

  async findByDeviceAndRoom(
    deviceId: string,
    roomId: string,
  ): Promise<RoomMember | null> {
    const docRef = this.getMembersCollection(roomId).doc(deviceId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    const data = doc.data()!;
    return {
      device_id: data.device_id,
      room_id: data.room_id,
      display_name: data.display_name,
      score: data.score,
      joined_at: data.joined_at.toDate().toISOString(),
    };
  }

  async findByRoom(roomId: string): Promise<RoomMember[]> {
    const snapshot = await this.getMembersCollection(roomId)
      .orderBy("score", "desc")
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        device_id: data.device_id,
        room_id: data.room_id,
        display_name: data.display_name,
        score: data.score,
        joined_at: data.joined_at.toDate().toISOString(),
      };
    });
  }

  async countByRoom(roomId: string): Promise<number> {
    const snapshot = await this.getMembersCollection(roomId).get();
    return snapshot.size;
  }

  async update(
    deviceId: string,
    roomId: string,
    data: UpdateMemberDTO,
  ): Promise<RoomMember | null> {
    const docRef = this.getMembersCollection(roomId).doc(deviceId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    const updateData: any = {};
    if (data.displayName !== undefined)
      updateData.display_name = data.displayName;
    if (data.score !== undefined) updateData.score = data.score;

    await docRef.update(updateData);

    return this.findByDeviceAndRoom(deviceId, roomId);
  }

  async updateScore(
    deviceId: string,
    roomId: string,
    delta: number,
  ): Promise<RoomMember | null> {
    const docRef = this.getMembersCollection(roomId).doc(deviceId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    await docRef.update({
      score: admin.firestore.FieldValue.increment(delta),
    });

    return this.findByDeviceAndRoom(deviceId, roomId);
  }

  async delete(deviceId: string, roomId: string): Promise<void> {
    const docRef = this.getMembersCollection(roomId).doc(deviceId);
    await docRef.delete();
  }

  async exists(deviceId: string, roomId: string): Promise<boolean> {
    const member = await this.findByDeviceAndRoom(deviceId, roomId);
    return member !== null;
  }
}
