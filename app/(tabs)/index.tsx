import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Message = {
  id: string;
  text: string;
  sender: "user" | "ai";
};

export default function HomeScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  async function sendMessage() {
  if (!input.trim()) {
    return;
  }

  const userText = input.trim();

  const newMessage: Message = {
    id: Date.now().toString(),
    text: userText,
    sender: "user",
  };

  setMessages((currentMessages) => [
    ...currentMessages,
    newMessage,
  ]);

  setInput("");

  try {
    const response = await fetch("http://10.1.10.47:3000/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    messages: [
      ...messages,
      newMessage,
    ],
  }),
});

    const data = await response.json();

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: data.reply ?? "I couldn't get a response.",
      sender: "ai",
    };

    setMessages((currentMessages) => [
      ...currentMessages,
      aiMessage,
    ]);
  } catch (error) {
    console.error(error);

    const errorMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: "I couldn't connect to the AI server.",
      sender: "ai",
    };

    setMessages((currentMessages) => [
      ...currentMessages,
      errorMessage,
    ]);
  }
}

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Personal AI</Text>
          <Text style={styles.subtitle}>Your personal assistant</Text>
        </View>

        {/* Messages */}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => (
            <View
              style={[
                styles.messageBubble,
                item.sender === "user"
                  ? styles.userMessage
                  : styles.aiMessage,
              ]}
            >
              <Text style={styles.messageText}>{item.text}</Text>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Hi! 👋</Text>

              <Text style={styles.emptyText}>
                What can I help you with?
              </Text>
            </View>
          }
        />

        {/* Message box */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Message your AI..."
            placeholderTextColor="#888"
            value={input}
            onChangeText={setInput}
            multiline
          />

          <Pressable
            style={styles.sendButton}
            onPress={sendMessage}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    marginTop: 3,
    fontSize: 14,
    color: "#666",
  },

  messageList: {
    flexGrow: 1,
    padding: 16,
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 30,
    fontWeight: "700",
  },

  emptyText: {
    marginTop: 8,
    fontSize: 17,
    color: "#666",
  },

  messageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 18,
    marginBottom: 10,
  },

  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#dcdcdc",
  },

  aiMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#ffffff",
  },

  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
  },

  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: "#eeeeee",
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 11,
    fontSize: 16,
  },

  sendButton: {
    marginLeft: 8,
    backgroundColor: "#222",
    borderRadius: 22,
    paddingHorizontal: 17,
    paddingVertical: 12,
  },

  sendButtonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});