import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";

const COMMUNITY_ACCESS_CODE = "COMMUNITY2026";

export default function EnterCodePage() {
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const onSubmitCode = (event) => {
    event.preventDefault();

    if (codeInput.trim().toUpperCase() === COMMUNITY_ACCESS_CODE) {
      setSuccess("Code verified successfully.");
      setError("");
      return;
    }

    setSuccess("");
    setError("Invalid code. Please try again.");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Enter Code" subtitle="Verify your community access code here" />

      <Card className="mx-auto w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Code Verification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmitCode} className="space-y-4">
            <div>
              <label htmlFor="community-code" className="mb-2 block text-sm font-medium text-slate-700">
                Community code
              </label>
              <input
                id="community-code"
                value={codeInput}
                onChange={(event) => {
                  setCodeInput(event.target.value);
                  if (error) setError("");
                  if (success) setSuccess("");
                }}
                placeholder="Enter your community code"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
                autoComplete="off"
              />
            </div>

            {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
            {success ? <p className="text-sm font-medium text-emerald-600">{success}</p> : null}

            <Button type="submit" disabled={!codeInput.trim()} className="w-full">
              Verify Code
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
