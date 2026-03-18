"use client";
import { useChat } from "@ai-sdk/react";
import { useState, useRef, useEffect } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ChatPanel({ dashboardData }: { dashboardData: any }) {
  const [isOpen, setIsOpen] = useState(false);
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

  // Check MNT balance when wallet connects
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

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-mantle-cyan text-black rounded-full w-14 h-14 flex items-center justify-center shadow-lg shadow-mantle-cyan/20 hover:scale-105 transition-transform cursor-pointer"
      >
        <span className="text-2xl">{isOpen ? "✕" : "🤖"}</span>
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 max-h-[520px] bg-mantle-card border border-mantle-border rounded-xl shadow-2xl flex flex-col">
          <div className="p-4 border-b border-mantle-border">
            <h3 className="font-semibold text-mantle-cyan flex items-center gap-2">
              🤖 Ask Mantle Oracle
            </h3>
            <p className="text-xs text-mantle-muted mt-1">
              AI-powered answers grounded in live ecosystem data
            </p>
          </div>

          {/* Gate: not connected */}
          {!isConnected && (
            <div className="p-6 flex flex-col items-center gap-4">
              <div className="text-center">
                <div className="text-3xl mb-2">🔒</div>
                <p className="text-sm text-mantle-muted mb-1">
                  Connect your wallet to access the Oracle
                </p>
                <p className="text-xs text-mantle-muted">
                  Requires 10,000+ $MNT on any chain
                </p>
              </div>
              <ConnectButton />
            </div>
          )}

          {/* Gate: connected but not enough MNT */}
          {isConnected && mntStatus.checked && !mntStatus.eligible && (
            <div className="p-6 flex flex-col items-center gap-3">
              <div className="text-center">
                <div className="text-3xl mb-2">⚠️</div>
                <p className="text-sm text-white mb-1">Insufficient $MNT</p>
                <p className="text-xs text-mantle-muted">
                  You hold{" "}
                  <span className="text-mantle-cyan font-mono">
                    {mntStatus.balance.toLocaleString("en-US", {
                      maximumFractionDigits: 0,
                    })}
                  </span>{" "}
                  MNT
                </p>
                <p className="text-xs text-mantle-muted mt-1">
                  Need 10,000+ $MNT (Mantle or Ethereum)
                </p>
              </div>
              <ConnectButton />
            </div>
          )}

          {/* Gate: checking balance */}
          {isConnected && !mntStatus.checked && (
            <div className="p-6 flex flex-col items-center gap-3">
              <div className="text-mantle-cyan animate-pulse text-lg">
                Checking $MNT balance...
              </div>
            </div>
          )}

          {/* Chat: eligible */}
          {canChat && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[300px]">
                {messages.length === 0 && (
                  <div className="text-mantle-muted text-sm space-y-2">
                    <p className="text-green-yield text-xs">
                      ✅ Verified: {mntStatus.balance.toLocaleString("en-US", { maximumFractionDigits: 0 })} MNT
                    </p>
                    <p className="mt-2">Try asking:</p>
                    <button
                      onClick={() => {
                        const event = {
                          target: {
                            value:
                              "What are the best yields on Mantle right now?",
                          },
                        } as React.ChangeEvent<HTMLInputElement>;
                        handleInputChange(event);
                      }}
                      className="block text-left text-mantle-cyan/80 hover:text-mantle-cyan text-xs cursor-pointer"
                    >
                      → &quot;Best yields on Mantle right now?&quot;
                    </button>
                    <button
                      onClick={() => {
                        const event = {
                          target: {
                            value: "Explain the CeDeFi flywheel on Mantle",
                          },
                        } as React.ChangeEvent<HTMLInputElement>;
                        handleInputChange(event);
                      }}
                      className="block text-left text-mantle-cyan/80 hover:text-mantle-cyan text-xs cursor-pointer"
                    >
                      → &quot;Explain the CeDeFi flywheel&quot;
                    </button>
                    <button
                      onClick={() => {
                        const event = {
                          target: {
                            value:
                              "Compare mETH staking vs cmETH restaking",
                          },
                        } as React.ChangeEvent<HTMLInputElement>;
                        handleInputChange(event);
                      }}
                      className="block text-left text-mantle-cyan/80 hover:text-mantle-cyan text-xs cursor-pointer"
                    >
                      → &quot;mETH staking vs cmETH restaking?&quot;
                    </button>
                  </div>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`text-sm ${m.role === "user" ? "text-right" : ""}`}
                  >
                    <div
                      className={`inline-block max-w-[85%] px-3 py-2 rounded-lg ${
                        m.role === "user"
                          ? "bg-mantle-cyan/20 text-white"
                          : "bg-mantle-dark text-mantle-text"
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{m.content}</div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="text-mantle-muted text-sm animate-pulse">
                    Thinking...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-3 border-t border-mantle-border flex gap-2"
              >
                <input
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Ask about Mantle ecosystem..."
                  className="flex-1 bg-mantle-dark border border-mantle-border rounded-lg px-3 py-2 text-sm text-white placeholder-mantle-muted focus:outline-none focus:border-mantle-cyan"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-mantle-cyan text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-mantle-cyan/90 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
