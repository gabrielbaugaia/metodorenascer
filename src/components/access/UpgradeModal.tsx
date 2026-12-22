import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, Check } from 'lucide-react';
import { STUDENT_CHECKOUT_PATH } from '@/lib/purchase';

const BENEFITS = [
  'Todos os treinos personalizados',
  'Plano nutricional completo',
  'Biblioteca de receitas ilimitada',
  'Mindset e desenvolvimento pessoal',
  'Suporte prioritário com mentor',
];

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  currentModule?: string;
  trialDaysLeft?: number;
}

export function UpgradeModal({ open, onClose }: UpgradeModalProps) {
  const openPlans = () => {
    window.location.assign(STUDENT_CHECKOUT_PATH);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-foreground/10 rounded-full">
              <Crown className="w-8 h-8 text-foreground" />
            </div>
          </div>
          <DialogTitle className="text-2xl">
            Desbloqueie o acesso completo
          </DialogTitle>
          <DialogDescription className="text-base">
            Você está no acesso limitado. Desbloqueie o plano completo para continuar.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-3 my-4">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3 text-sm">
              <Check className="w-4 h-4 text-foreground shrink-0" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-3">
          <Button variant="default" className="w-full" onClick={openPlans}>
            Ver planos atuais
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-2">
          Compra pela página da consultoria. Cancelamento conforme os Termos de Uso.
        </p>
      </DialogContent>
    </Dialog>
  );
}
