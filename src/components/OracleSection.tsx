"use client";
import { useChat } from "@ai-sdk/react";
import { useState, useRef, useEffect } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { IconOracle, IconLock, IconWarning, IconCheck } from "./icons";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function OracleSection({ dashboardData }: { dashboardData: any }) {
  const [mntStatus, setMntStatus] = useState<{
    eligible: boolean;
    balance: number;
    checked: boolean;
  }>({ eligible: false, balance: 0, checked: false });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { address, isConnected } = useAccount();

  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat({
      api: "/api/chat",
      body: { dashboardData },
    });

  useEffect(() => {
    if (address && isConnected) {
      fetch("/api/check-mnt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      })
        .then((r) => r.json())
        .then((d) =>
          setMntStatus({ eligible: d.eligible, balance: d.balance, checked: true })
        )
        .catch(() => setMntStatus({ eligible: false, balance: 0, checked: true }));
    } else {
      setMntStatus({ eligible: false, balance: 0, checked: false });
    }
  }, [address, isConnected]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const canChat = isConnected && mntStatus.eligible;

  const suggestions = [
    "What are the best yields on Mantle right now?",
    "Explain the CeDeFi flywheel on Mantle",
    "Compare mETH staking vs cmETH restaking",
    "What's the current state of Aave V3 on Mantle?",
  ];

  return (
    <div className="bg-mantle-card border border-mantle-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-mantle-primary/5 via-mantle-card to-mantle-primary/3 border-b border-mantle-border px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconOracle className="w-7 h-7 text-mantle-primary" />
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Ask <span className="text-mantle-primary">ANALYZOOOR</span>
            </h2>
            <p className="text-[11px] text-mantle-dim mt-0.5">
              AI agent grounded in live ecosystem data · Powered by mantle-mcp &amp; mantle-skills
            </p>
          </div>
        </div>
        {canChat && (
          <span className="flex items-center gap-1.5 text-[11px] bg-green-up/10 text-green-up border border-green-up/20 px-3 py-1.5 rounded-lg font-medium">
            <IconCheck className="w-3.5 h-3.5" />
            {mntStatus.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })} MNT
          </span>
        )}
      </div>

      {/* Gate: not connected */}
      {!isConnected && (
        <div className="px-6 py-14 flex flex-col items-center gap-5">
          <IconLock className="w-10 h-10 text-mantle-dim" />
          <div className="text-center max-w-md">
            <p className="text-white font-medium mb-1.5">
              Connect your wallet to access the ANALYZOOOR
            </p>
            <p className="text-sm text-mantle-muted">
              Hold <span className="text-mantle-primary font-mono font-medium">10,000+ $MNT</span> on Mantle or Ethereum to unlock AI-powered ecosystem intelligence
            </p>
          </div>
          <ConnectButton />
        </div>
      )}

      {/* Gate: checking */}
      {isConnected && !mntStatus.checked && (
        <div className="px-6 py-14 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-mantle-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-mantle-muted text-sm">Checking $MNT balance across chains...</p>
        </div>
      )}

      {/* Gate: not enough MNT */}
      {isConnected && mntStatus.checked && !mntStatus.eligible && (
        <div className="px-6 py-14 flex flex-col items-center gap-5">
          <IconWarning className="w-10 h-10 text-yellow-warn" />
          <div className="text-center max-w-md">
            <p className="text-white font-medium mb-1.5">Insufficient $MNT Balance</p>
            <p className="text-sm text-mantle-muted">
              You hold{" "}
              <span className="text-mantle-primary font-mono font-bold">
                {mntStatus.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </span>{" "}
              MNT · Need{" "}
              <span className="text-white font-mono">10,000+</span> to access the ANALYZOOOR
            </p>
          </div>
          <ConnectButton />
        </div>
      )}

      {/* Chat: unlocked */}
      {canChat && (
        <div className="flex flex-col" style={{ minHeight: 340 }}>
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3 max-h-[420px]">
            {messages.length === 0 && (
              <div className="space-y-4">
                <p className="text-mantle-muted text-sm">
                  Ask anything about the Mantle ecosystem — answers are grounded in the live data below.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        const event = {
                          target: { value: s },
                        } as React.ChangeEvent<HTMLInputElement>;
                        handleInputChange(event);
                      }}
                      className="text-left bg-mantle-bg/60 hover:bg-mantle-surface border border-mantle-border/50 hover:border-mantle-primary/30 rounded-xl px-4 py-3 text-xs text-mantle-muted hover:text-mantle-primary transition-all cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-mantle-primary/15 text-white rounded-br-md"
                      : "bg-mantle-bg border border-mantle-border/50 text-mantle-text rounded-bl-md"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.content}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-mantle-bg border border-mantle-border/50 rounded-2xl rounded-bl-md px-4 py-3 text-sm text-mantle-dim">
                  <span className="animate-pulse">Analyzing ecosystem data...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="px-6 py-4 border-t border-mantle-border flex gap-3"
          >
            <input
              value={input}
              onChange={handleInputChange}
              placeholder="Ask about yields, mETH, CeDeFi strategies, protocols..."
              className="flex-1 bg-mantle-bg border border-mantle-border rounded-xl px-4 py-3 text-sm text-white placeholder-mantle-dim focus:outline-none focus:border-mantle-primary/50 transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-mantle-primary text-mantle-bg px-6 py-3 rounded-xl text-sm font-semibold hover:bg-mantle-primary-light disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-all"
            >
              Ask
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
