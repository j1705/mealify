import { useNavigate } from "react-router-dom";
import { useToast } from "../components/ui/toastContext";
import { useSaving } from "./useSaving";

type SaveActionOptions = {
  save: () => Promise<unknown>;
  successMessage: string;
  redirectTo: string;
};

export function useSaveAction({ save, successMessage, redirectTo }: SaveActionOptions) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { saving, error, run } = useSaving();

  const submit = () =>
    run(async () => {
      await save();
      showToast(successMessage);
      navigate(redirectTo);
    });

  return { saving, error, submit };
}
