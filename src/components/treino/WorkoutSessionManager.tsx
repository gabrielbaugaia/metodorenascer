import { useState, useEffect } from "react";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Clock, ArrowLeft, CheckCircle, Loader2, RotateCcw } from "lucide-react";
import { useWorkoutSession, SessionSummary } from "@/hooks/useWorkoutSession";
import { ExerciseSetTracker } from "./ExerciseSetTracker";
import { RestCountdown } from "./RestCountdown";
import { WorkoutSummary } from "./WorkoutSummary";
import { ExerciseVideoModal } from "./ExerciseVideoModal";
import { cn } from "@/lib/utils";
import { WorkoutFeedbackDialog, WorkoutFeedback } from "./WorkoutFeedbackDialog";
import { useWakeLock } from "@/hooks/useWakeLock";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  videoUrl?: string | undefined;
  tips?: string | undefined;
  completed?: boolean | undefined;
}

interface WorkoutSessionManagerProps {
  workoutName: string;
  exercises: Exercise[];
  onComplete: (durationSeconds: number, sessionId: string) => void;
  onCancel: () => void;
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function WorkoutSessionManager({
  workoutName,
  exercises,
  onComplete,
  onCancel,
}: WorkoutSessionManagerProps) {
  const session = useWorkoutSession(exercises);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [started, setStarted] = useState(false);
  const [recovered, setRecovered] = useState(false);

  // Modal state for exercise GIF + inline tracking
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  useWakeLock(started && !summary);

  // Attempt to rehydrate active session on mount
  useEffect(() => {
    session.rehydrateSession(workoutName).then((found) => {
      if (found) {
        setStarted(true);
        setRecovered(true);
      }
    });
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { trackWorkoutStarted } = useAnalytics();

  const handleExerciseClick = (exerciseName: string) => {
    const ex = exercises.find((e) => e.name === exerciseName);
    if (ex) {
      setSelectedExercise(ex);
      setModalOpen(true);
    }
  };

  const handleStart = async () => {
    trackWorkoutStarted(workoutName);
    await session.startSession(workoutName);
    setStarted(true);
  };

  const handleFinish = () => setFeedbackOpen(true);

  const handleFeedbackSubmit = async (feedback: WorkoutFeedback) => {
    const result = await session.finishSession(feedback as unknown as Record<string, unknown>);
    setFeedbackOpen(false);
    if (result) {
      setSummary(result);
    }
  };

  const handleSummaryClose = () => {
    if (summary && session.sessionId) {
      onComplete(summary.totalDurationSeconds, session.sessionId);
    }
    setSummary(null);
  };

  // Summary screen
  if (summary) {
    return (
      <WorkoutSummary
        summary={summary}
        workoutName={workoutName}
        onClose={handleSummaryClose}
      />
    );
  }

  // Recovering / checking for active session
  if (session.isRecovering) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h2 className="text-lg font-bold text-foreground uppercase">{workoutName}</h2>
        </div>
        <Card className="p-8 text-center space-y-3">
          <Loader2 className="w-8 h-8 mx-auto animate-spin text-foreground" />
          <p className="text-sm text-muted-foreground">Verificando sessão anterior...</p>
        </Card>
      </div>
    );
  }

  // Pre-start screen (only if no recovered session)
  if (!started) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-lg font-bold text-foreground uppercase">
              {workoutName}
            </h2>
            <p className="text-xs text-muted-foreground">
              {exercises.length} exercícios
            </p>
          </div>
        </div>

        <Card className="p-6 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-brand-gold flex items-center justify-center">
            <Clock className="w-8 h-8 text-warning-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Pronto para treinar?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              O cronômetro vai iniciar e você registrará a carga de cada série.
              O descanso entre séries é obrigatório.
            </p>
          </div>
          <Button
            variant="default"
            size="lg"
            className="w-full"
            onClick={handleStart}
          >
            Iniciar Treino
          </Button>
        </Card>
      </div>
    );
  }

  // Active session
  const selectedRestSeconds = selectedExercise
    ? session.parseRest(selectedExercise.rest)
    : 60;

  return (
    <div className="space-y-4">
      {/* Rest countdown banner — non-blocking, always visible */}
      {session.restTimer.active && (
        <RestCountdown
          remainingSeconds={session.restTimer.remainingSeconds}
          totalSeconds={
            session.parseRest(
              exercises.find(
                (e) => e.name === session.restTimer.exerciseName
              )?.rest || "60s"
            )
          }
          exerciseName={session.restTimer.exerciseName}
        />
      )}

      {/* Header with timer */}
      <div className="flex items-center justify-between sticky top-0 z-40 bg-background/95 backdrop-blur-xs py-2 -mx-1 px-1">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label="Fechar" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-sm font-bold text-foreground uppercase">
              {workoutName}
            </h2>
            {recovered && (
              <p className="text-xs text-foreground flex items-center gap-1">
                <RotateCcw className="w-3 h-3" />
                Sessão recuperada
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground/10 border border-foreground/20">
           <Clock className="w-4 h-4 text-brand-gold" />
           <span className="text-sm font-bold text-foreground tabular-nums">
            {formatElapsed(session.elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Exercise trackers */}
      <div className="space-y-3">
        {exercises.map((exercise) => (
          <ExerciseSetTracker
            key={exercise.name}
            exerciseName={exercise.name}
            totalSets={exercise.sets}
            prescribedReps={exercise.reps}
            prescribedRest={exercise.rest}
            restSeconds={session.parseRest(exercise.rest)}
            completedSets={session.getCompletedSets(exercise.name)}
            lastWeight={session.lastWeights[exercise.name] || 0}
            canLog={session.canLogSet()}
            onLogSet={session.logSet}
            onExerciseClick={handleExerciseClick}
          />
        ))}
      </div>

      {/* Complete button */}
      <Button
        variant="default"
        size="lg"
        className="w-full"
        disabled={session.saving}
        onClick={handleFinish}
      >
        {session.saving ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <CheckCircle className="w-4 h-4 mr-2" />
        )}
        Concluir Treino
      </Button>

      <WorkoutFeedbackDialog
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        saving={session.saving}
        onSubmit={handleFeedbackSubmit}
      />

      {/* Exercise Video Modal with inline session tracking */}
      <ExerciseVideoModal
        exercise={selectedExercise}
        open={modalOpen}
        onOpenChange={setModalOpen}
        sessionActive={true}
        completedSets={
          selectedExercise
            ? session.getCompletedSets(selectedExercise.name)
            : []
        }
        lastWeight={
          selectedExercise
            ? session.lastWeights[selectedExercise.name] || 0
            : 0
        }
        canLog={session.canLogSet()}
        onLogSet={session.logSet}
        restTimer={session.restTimer}
        restTotalSeconds={selectedRestSeconds}
      />
    </div>
  );
}
