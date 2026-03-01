import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Alert,
} from "react-native";
import {
  useScoreboard,
  useUpdateScore,
  useUpdateDisplayName,
} from "../hooks/useScoreboard";
import { useRoomDetails } from "../hooks/useRooms";
import { useLeaveRoom } from "../hooks/useInvites";
import { DeviceIdentityStorage } from "../utils/DeviceIdentityStorage";

export default function ScoreboardScreen({ route, navigation }: any) {
  const { roomId, roomName } = route.params;
  const [myDeviceId, setMyDeviceId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState("");

  const { room, loading: roomLoading } = useRoomDetails(roomId);
  const { members, loading, error, refresh } = useScoreboard(roomId);
  const { updateScore, loading: scoreLoading } = useUpdateScore(roomId);
  const { updateDisplayName, loading: nameLoading } =
    useUpdateDisplayName(roomId);
  const { leaveRoom, loading: leaveLoading } = useLeaveRoom();

  useEffect(() => {
    DeviceIdentityStorage.getDeviceId().then(setMyDeviceId);
  }, []);

  const canEditScore = (member: any) => {
    if (!room) return false;
    if (room.score_edit_policy === "any") return true;
    return member.device_id === myDeviceId;
  };

  const handleScoreChange = async (targetDeviceId: string, delta: number) => {
    const result = await updateScore(targetDeviceId, delta);
    if (result) {
      refresh();
    }
  };

  const handleNameChange = async () => {
    if (!myDeviceId || !newDisplayName.trim()) {
      Alert.alert("Error", "Display name cannot be empty");
      return;
    }

    const result = await updateDisplayName(myDeviceId, newDisplayName.trim());
    if (result) {
      setEditingName(false);
      setNewDisplayName("");
      refresh();
    }
  };

  const handleLeave = () => {
    Alert.alert("Leave Room", "Are you sure you want to leave this room?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: async () => {
          try {
            await leaveRoom(roomId);
            navigation.navigate("Home" as never);
          } catch (err) {
            // Error is handled by the hook
          }
        },
      },
    ]);
  };

  const renderMember = ({ item, index }: any) => {
    const isMe = item.device_id === myDeviceId;
    const canEdit = canEditScore(item);

    return (
      <View style={[styles.memberCard, isMe && styles.memberCardMe]}>
        <View style={styles.rankContainer}>
          <Text style={styles.rank}>#{index + 1}</Text>
        </View>
        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>
            {item.display_name || "Anonymous"}
            {isMe && <Text style={styles.meLabel}> (You)</Text>}
          </Text>
          <Text style={styles.deviceId}>
            {item.device_id.substring(0, 8)}...
          </Text>
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.score}>{item.score}</Text>
          {canEdit && (
            <View style={styles.scoreButtons}>
              <TouchableOpacity
                style={styles.scoreButton}
                onPress={() => handleScoreChange(item.device_id, -1)}
                disabled={scoreLoading}
              >
                <Text style={styles.scoreButtonText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.scoreButton, styles.scoreButtonPlus]}
                onPress={() => handleScoreChange(item.device_id, 1)}
                disabled={scoreLoading}
              >
                <Text style={styles.scoreButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const myMember = members.find((m) => m.device_id === myDeviceId);

  return (
    <View style={styles.container}>
      {/* Room Info Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{roomName}</Text>
        {room && (
          <View style={styles.headerDetails}>
            <Text style={styles.headerDetail}>Code: {room.invite_code}</Text>
            <Text style={styles.headerDetail}>Mode: {room.mode}</Text>
            <Text style={styles.headerDetail}>
              Policy: {room.score_edit_policy === "own" ? "Own Only" : "Anyone"}
            </Text>
          </View>
        )}
      </View>

      {/* My Display Name Section */}
      {myMember && (
        <View style={styles.nameSection}>
          {editingName ? (
            <View style={styles.nameEditContainer}>
              <TextInput
                style={styles.nameInput}
                value={newDisplayName}
                onChangeText={setNewDisplayName}
                placeholder="Enter display name"
                autoFocus
              />
              <TouchableOpacity
                style={styles.nameSaveButton}
                onPress={handleNameChange}
                disabled={nameLoading}
              >
                <Text style={styles.nameSaveButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nameCancelButton}
                onPress={() => {
                  setEditingName(false);
                  setNewDisplayName("");
                }}
              >
                <Text style={styles.nameCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.nameDisplayContainer}
              onPress={() => {
                setNewDisplayName(myMember.display_name || "");
                setEditingName(true);
              }}
            >
              <Text style={styles.nameLabel}>My Name:</Text>
              <Text style={styles.nameValue}>
                {myMember.display_name || "Anonymous"}
              </Text>
              <Text style={styles.nameEdit}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Scoreboard List */}
      {loading && !members.length ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={members}
          renderItem={renderMember}
          keyExtractor={(item) => item.device_id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refresh} />
          }
        />
      )}

      {/* Leave Button */}
      <TouchableOpacity
        style={styles.leaveButton}
        onPress={handleLeave}
        disabled={leaveLoading}
      >
        {leaveLoading ? (
          <ActivityIndicator color="#FF3B30" />
        ) : (
          <Text style={styles.leaveButtonText}>Leave Room</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  headerDetails: {
    flexDirection: "row",
    gap: 16,
  },
  headerDetail: {
    fontSize: 12,
    color: "#666",
  },
  nameSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  nameDisplayContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  nameLabel: {
    fontSize: 14,
    color: "#666",
    marginRight: 8,
  },
  nameValue: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  nameEdit: {
    fontSize: 14,
    color: "#007AFF",
  },
  nameEditContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  nameInput: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 8,
    borderRadius: 6,
    fontSize: 16,
  },
  nameSaveButton: {
    backgroundColor: "#34C759",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  nameSaveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  nameCancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  nameCancelButtonText: {
    color: "#666",
  },
  listContainer: {
    padding: 16,
  },
  memberCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  memberCardMe: {
    borderWidth: 2,
    borderColor: "#007AFF",
  },
  rankContainer: {
    width: 40,
    alignItems: "center",
  },
  rank: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  meLabel: {
    color: "#007AFF",
    fontSize: 14,
  },
  deviceId: {
    fontSize: 12,
    color: "#999",
  },
  scoreContainer: {
    alignItems: "flex-end",
  },
  score: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  scoreButtons: {
    flexDirection: "row",
    gap: 8,
  },
  scoreButton: {
    width: 36,
    height: 36,
    backgroundColor: "#FF3B30",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreButtonPlus: {
    backgroundColor: "#34C759",
  },
  scoreButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  leaveButton: {
    margin: 16,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FF3B30",
  },
  leaveButtonText: {
    color: "#FF3B30",
    fontSize: 16,
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    color: "#FF3B30",
    textAlign: "center",
  },
});
