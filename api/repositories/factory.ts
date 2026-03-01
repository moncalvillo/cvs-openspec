import { IDeviceRepository } from "./interfaces/IDeviceRepository";
import { IRoomRepository } from "./interfaces/IRoomRepository";
import { IRoomMemberRepository } from "./interfaces/IRoomMemberRepository";
import {
  FirebaseDeviceRepository,
  FirebaseRoomRepository,
  FirebaseRoomMemberRepository,
} from "./firebase";

type DatabaseProvider = "firebase" | "supabase";

const provider =
  (process.env.DATABASE_PROVIDER as DatabaseProvider) || "firebase";

export function createDeviceRepository(): IDeviceRepository {
  switch (provider) {
    case "firebase":
      return new FirebaseDeviceRepository();
    case "supabase":
      throw new Error("Supabase repository not implemented yet");
    default:
      throw new Error(`Unknown database provider: ${provider}`);
  }
}

export function createRoomRepository(): IRoomRepository {
  switch (provider) {
    case "firebase":
      return new FirebaseRoomRepository();
    case "supabase":
      throw new Error("Supabase repository not implemented yet");
    default:
      throw new Error(`Unknown database provider: ${provider}`);
  }
}

export function createRoomMemberRepository(): IRoomMemberRepository {
  switch (provider) {
    case "firebase":
      return new FirebaseRoomMemberRepository();
    case "supabase":
      throw new Error("Supabase repository not implemented yet");
    default:
      throw new Error(`Unknown database provider: ${provider}`);
  }
}
