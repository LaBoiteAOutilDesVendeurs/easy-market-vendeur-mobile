import * as React from "react";

import { useCallback, useState } from "react";
import { SuccessModal } from "../shared/Modals";

export function useSuccessModal(title: string) {
  const [success, setSuccess] = useState(false);

  const renderModal = useCallback(
    (onClose: () => void) => {
      return (
        <SuccessModal
          title={title}
          visible={success}
          onHide={() => {
            setSuccess(false);
            onClose();
          }}
        />
      );
    },
    [success, title]
  );

  return {
    onShow: setSuccess,
    renderModal,
  };
}
