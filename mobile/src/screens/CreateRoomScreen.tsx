import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useCreateRoom } from "../hooks/useRooms";

export default function CreateRoomScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"individual" | "teams">("individual");
  const [scoreEditPolicy, setScoreEditPolicy] = useState<"own" | "any">("own");
  const [maxMembers, setMaxMembers] = useState(10);

  const { createRoom, loading, error } = useCreateRoom();

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Room name is required");
      return;
    }

    const result = await createRoom({
      name: name.trim(),
      mode,
      score_edit_policy: scoreEditPolicy,
      max_members: maxMembers,
    });

    if (result) {
      Alert.alert(
        "Room Created",
        `Invite code: ${result.invite_code}\n\nShare this code with others to join.`,
        [
          {
            text: "OK",
            onPress: () =>
              navigation.replace("Scoreboard", {
                roomId: result.id,
                roomName: result.name,
              }),
          },
        ],
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.label}>Room Name *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter room name"
          autoCapitalize="words"
        />

        <Text style={styles.label}>Mode</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={mode}
            onValueChange={(value) => setMode(value)}
            style={styles.picker}
          >
            <Picker.Item label="Individual" value="individual" />
            <Picker.Item label="Teams" value="teams" />
          </Picker>
        </View>

        <Text style={styles.label}>Score Edit Policy</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={scoreEditPolicy}
            onValueChange={(value) => setScoreEditPolicy(value)}
            style={styles.picker}
          >
            <Picker.Item label="Own Score Only" value="own" />
            <Picker.Item label="Anyone Can Edit" value="any" />
          </Picker>
        </View>

        <Text style={styles.label}>Max Members: {maxMembers}</Text>
        <View style={styles.sliderContainer}>
          {[5, 10, 20, 50].map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.sliderButton,
                maxMembers === value && styles.sliderButtonActive,
              ]}
              onPress={() => setMaxMembers(value)}
            >
              <Text
                style={[
                  styles.sliderButtonText,
                  maxMembers === value && styles.sliderButtonTextActive,
                ]}
              >
                {value}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.createButton, loading && styles.createButtonDisabled]}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createButtonText}>Create Room</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  formContainer: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
    color: "#333",
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  sliderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  sliderButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  sliderButtonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  sliderButtonText: {
    fontSize: 16,
    color: "#666",
  },
  sliderButtonTextActive: {
    color: "#fff",
    fontWeight: "600",
  },
  createButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 32,
    marginBottom: 32,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 14,
    marginTop: 16,
    textAlign: "center",
  },
});
