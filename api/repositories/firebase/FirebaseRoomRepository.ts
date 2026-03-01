import { db } from "../../firebase/config";
import admin from "firebase-admin";
import {
  IRoomRepository,
  Room,
  CreateRoomDTO,
  UpdateRoomDTO,
} from "../interfaces/IRoomRepository";

export class FirebaseRoomRepository implements IRoomRepository {
  private collection = db.collection("rooms");

  async create(data: CreateRoomDTO): Promise<Room> {
    const now = new Date();
    const docRef = this.collection.doc();

    const roomData = {
      name: data.name,
      description: data.description || null,
      created_by: data.createdBy,
      invite_code: data.inviteCode,
      score_edit_policy: data.scoreEditPolicy || "any",
      max_members: data.maxMembers || null,
      member_count: 0,
      created_at: now,
      updated_at: now,
    };

    await docRef.set(roomData);

    return {
      id: docRef.id,
      name: roomData.name,
      description: roomData.description,
      created_by: roomData.created_by,
      invite_code: roomData.invite_code,
      score_edit_policy: roomData.score_edit_policy,
      max_members: roomData.max_members,
      member_count: roomData.member_count,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
  }

  async findById(id: string): Promise<Room | null> {
    const doc = await this.collection.doc(id).get();

    if (!doc.exists) {
      return null;
    }

    const data = doc.data()!;
    return {
      id: doc.id,
      name: data.name,
      description: data.description,
      created_by: data.created_by,
      invite_code: data.invite_code,
      score_edit_policy: data.score_edit_policy,
      max_members: data.max_members,
      member_count: data.member_count,
      created_at: data.created_at.toDate().toISOString(),
      updated_at: data.updated_at.toDate().toISOString(),
    };
  }

  async findByInviteCode(inviteCode: string): Promise<Room | null> {
    const snapshot = await this.collection
      .where("invite_code", "==", inviteCode)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    const data = doc.data();

    return {
      id: doc.id,
      name: data.name,
      description: data.description,
      created_by: data.created_by,
      invite_code: data.invite_code,
      score_edit_policy: data.score_edit_policy,
      max_members: data.max_members,
      member_count: data.member_count,
      created_at: data.created_at.toDate().toISOString(),
      updated_at: data.updated_at.toDate().toISOString(),
    };
  }

  async findByDevice(deviceId: string): Promise<Room[]> {
    // Get all room memberships for this device
    const membershipsSnapshot = await db
      .collectionGroup("members")
      .where("device_id", "==", deviceId)
      .get();

    if (membershipsSnapshot.empty) {
      return [];
    }

    // Extract unique room IDs
    const roomIds = new Set<string>();
    membershipsSnapshot.docs.forEach((doc) => {
      // Get room ID from parent document
      const roomId = doc.ref.parent.parent?.id;
      if (roomId) {
        roomIds.add(roomId);
      }
    });

    // Fetch all rooms
    const rooms: Room[] = [];
    for (const roomId of roomIds) {
      const room = await this.findById(roomId);
      if (room) {
        rooms.push(room);
      }
    }

    return rooms;
  }

  async update(id: string, data: UpdateRoomDTO): Promise<Room | null> {
    const docRef = this.collection.doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    const updateData: any = {
      updated_at: new Date(),
    };

    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.scoreEditPolicy !== undefined)
      updateData.score_edit_policy = data.scoreEditPolicy;
    if (data.maxMembers !== undefined) updateData.max_members = data.maxMembers;

    await docRef.update(updateData);

    return this.findById(id);
  }

  async incrementMemberCount(id: string): Promise<void> {
    await this.collection.doc(id).update({
      member_count: admin.firestore.FieldValue.increment(1),
    });
  }

  async decrementMemberCount(id: string): Promise<void> {
    await this.collection.doc(id).update({
      member_count: admin.firestore.FieldValue.increment(-1),
    });
  }
}
