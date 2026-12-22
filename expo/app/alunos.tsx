import { Stack } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { stackHeader } from "@/components/choice";
import { Notice, remoteState, RowLine, ScreenTitle } from "@/components/screen";
import { Input } from "@/components/ui/Input";
import { listStudents, type ListStudentsOutput } from "@/lib/api.gen";
import { longDate, one } from "@/lib/format";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type Student = ListStudentsOutput["students"][number];

export default function Alunos() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const remote = useRemote(listStudents, true);
  const [query, setQuery] = useState("");
  const pending = remoteState(remote, "Os alunos");
  const all = remote.data?.students ?? [];
  const shown = query.trim() ? all.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase())) : all;

  const header = (
    <View>
      <ScreenTitle title="Alunos" detail={remote.data ? `${all.length} ativos` : null} />
      {pending ? (
        // A failed load here is also what a non-administrator sees.
        remote.status === "failed" ? <Notice title="Lista indisponível" body="A lista de alunos aparece apenas para a conta de administrador." action={{ label: "Tentar de novo", onPress: remote.reload }} /> : pending
      ) : (
        <View className="mb-item mt-group">
          <Input accessibilityLabel="Buscar aluno" value={query} onChangeText={setQuery} placeholder="Buscar pelo nome" placeholderTextColor={colors.mutedForeground} autoCorrect={false} className="font-body text-[17px]" />
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={stackHeader("Perfil", colors)} />
      <FlatList<Student>
        data={pending ? [] : shown}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={!pending && query.trim() ? <Text className="mt-inset font-body text-[17px] leading-[22px] text-muted-foreground">Nenhum aluno com esse nome.</Text> : undefined}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}
        renderItem={({ item, index }) => (
          <View className="min-h-[64px] flex-row items-center py-stack">
            {index > 0 ? <RowLine /> : null}
            <View className="flex-1">
              <Text numberOfLines={1} className="font-medium text-[17px] leading-[22px] text-foreground">{item.name}</Text>
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">
                {item.lastWorkout ? `Treinou em ${longDate(item.lastWorkout)}` : "Sem treino nos últimos 90 dias"}
              </Text>
              <Text className="font-body text-[15px] leading-[20px] text-muted-foreground">
                {!item.anamneseDone ? "Anamnese pendente" : item.lastCheckin ? `Check-in em ${longDate(item.lastCheckin)}` : "Sem check-in recente"}
              </Text>
            </View>
            {item.weightKg !== null ? (
              <View className="ml-item flex-row items-baseline">
                <Text className="font-display text-[22px] leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{one(item.weightKg)}</Text>
                <Text className="ml-inline font-body text-[13px] leading-[18px] text-muted-foreground">kg</Text>
              </View>
            ) : null}
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
