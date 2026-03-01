import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useJoinRoom } from "../hooks/useInvites";

export default function JoinRoomScreen({ navigation }: any) {
  const [inviteCode, setInviteCode] = useState("");
  const { joinRoom, loading, error } = useJoinRoom();

  const handleJoin = async () => {
    const code = inviteCode.trim();
    if (!code) {
      Alert.alert("Error", "Please enter an invite code");
      return;
    }

    const result = await joinRoom(code);
    if (result) {
      Alert.alert("Success", `Joined ${result.room.name}!`, [
        {
          text: "OK",
          onPress: () =>
            navigation.replace("Scoreboard", {
              roomId: result.room.id,
              roomName: result.room.name,
            }),
        },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Enter Invite Code</Text>
        <Text style={styles.subtitle}>
          Ask the room creator for the invite code
        </Text>

        <TextInput
          style={styles.input}
          value={inviteCode}
          onChangeText={setInviteCode}
          placeholder="e.g., AbC123"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={8}
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.joinButton, loading && styles.joinButtonDisabled]}
          onPress={handleJoin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.joinButtonText}>Join Room</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
  },
  formContainer: {
    padding: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 32,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    fontSize: 18,
    borderWidth: 1,
    borderColor: "#ddd",
    textAlign: "center",
    letterSpacing: 2,
    fontWeight: "600",
  },
  joinButton: {
    backgroundColor: "#34C759",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 24,
  },
  joinButtonDisabled: {
    opacity: 0.6,
  },
  joinButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  backButton: {
    padding: 16,
    alignItems: "center",
    marginTop: 16,
  },
  backButtonText: {
    color: "#007AFF",
    fontSize: 16,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 14,
    marginTop: 16,
    textAlign: "center",
  },
});
