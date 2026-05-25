import { useState } from "react";
import { Button } from "react-bootstrap";

export function CrashButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    const objekKosong = null;
    return <div>{objekKosong.namaUser}</div>;
  }

  return (
    <Button variant="danger" className="mt-3 w-100" onClick={() => setShouldCrash(true)}>
      💥 Simulasikan Aplikasi Crash
    </Button>
  );
}
