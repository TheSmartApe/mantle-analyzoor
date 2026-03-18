"use client";
import { useChat } from "@ai-sdk/react";
import { useState, useRef, useEffect } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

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
    <div className="bg-mantle-card border border-mantle-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-mantle-cyan/10 to-mantle-red/5 border-b border-mantle-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🤖</span>
          <div>
            <h2 className="text-lg font-bold text-white">Ask Mantle Oracle</h2>
            <p className="text-xs text-mantle-muted">
              AI agent grounded in live ecosystem data · Powered by mantle-mcp &amp; mantle-skills
            </p>
          </div>
        </div>
        {canChat && (
          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
            ✅ {mntStatus.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })} MNT
          </span>
        )}
      </div>

      {/* Gate: not connected */}
      {!isConnected && (
        <div className="px-6 py-10 flex flex-col items-center gap-4">
          <div className="text-5xl opacity-40">🔒</div>
          <div className="text-center max-w-md">
            <p className="text-white font-medium mb-1">
              Connect your wallet to access the Oracle
            </p>
            <p className="text-sm text-mantle-muted">
              Hold <span className="text-mantle-cyan font-mono">10,000+ $MNT</span> on Mantle or Ethereum to unlock AI-powered ecosystem intelligence
            </p>
          </div>
          <ConnectButton />
        </div>
      )}

      {/* Gate: checking */}
      {isConnected && !mntStatus.checked && (
        <div className="px-6 py-10 flex flex-col items-center gap-3">
          <div className="text-mantle-cyan animate-pulse text-2xl">🔍</div>
          <p className="text-mantle-muted text-sm">Checking $MNT balance across chains...</p>
        </div>
      )}

      {/* Gate: not enough MNT */}
      {isConnected && mntStatus.checked && !mntStatus.eligible && (
        <div className="px-6 py-10 flex flex-col items-center gap-4">
          <div className="text-5xl opacity-40">⚠️</div>
          <div className="text-center max-w-md">
            <p className="text-white font-medium mb-1">Insufficient $MNT Balance</p>
            <p className="text-sm text-mantle-muted">
              You hold{" "}
              <span className="text-mantle-cyan font-mono font-bold">
                {mntStatus.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </span>{" "}
              MNT · Need{" "}
              <span className="text-white font-mono">10,000+</span> to access the Oracle
            </p>
          </div>
          <ConnectButton />
        </div>
      )}

      {/* Chat: unlocked */}
      {canChat && (
        <div className="flex flex-col" style={{ minHeight: 320 }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 max-h-[400px]">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-mantle-muted text-sm">Ask anything about the Mantle ecosystem — answers are grounded in the live data below.</p>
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
                      className="text-left bg-mantle-dark/60 hover:bg-mantle-dark border border-mantle-border/50 hover:border-mantle-cyan/30 rounded-lg px-3 py-2 text-xs text-mantle-muted hover:text-mantle-cyan transition-colors cursor-pointer"
                    >
                      → {s}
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
                  className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm ${
                    m.role === "user"
                      ? "bg-mantle-cyan/20 text-white rounded-br-sm"
                      : "bg-mantle-dark border border-mantle-border text-mantle-text rounded-bl-sm"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.content}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-mantle-dark border border-mantle-border rounded-xl px-4 py-2.5 text-sm text-mantle-muted">
                  <span className="animate-pulse">Analyzing ecosystem data...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="px-6 py-4 border-t border-mantle-border flex gap-3"
          >
            <input
              value={input}
              onChange={handleInputChange}
              placeholder="Ask about yields, mETH, CeDeFi strategies, protocols..."
              className="flex-1 bg-mantle-dark border border-mantle-border rounded-xl px-4 py-3 text-sm text-white placeholder-mantle-muted focus:outline-none focus:border-mantle-cyan transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-mantle-cyan text-black px-5 py-3 rounded-xl text-sm font-semibold hover:bg-mantle-cyan/90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-opacity"
            >
              Ask
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
