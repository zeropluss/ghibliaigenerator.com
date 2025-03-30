import type React from "react"
import { Loader2, Bean } from "lucide-react"
import { useAppContext } from "@/contexts/app"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Turnstile } from '@marsidev/react-turnstile'
import { UserCredits } from "@/types/user"

type StyleOption = {
  id: string
  name: string
  image: string
}

type Tab = {
  id: string
  name: string
}

interface StyleSectionProps {
  styleOptions: StyleOption[]
  tabs: Tab[]
  selectedStyle: string | null
  activeTab: string
  onStyleSelect: (styleId: string) => void
  onTabChange: (tabId: string) => void
  onGenerate: (turnstileToken: string, styleId: string) => void
  isGenerating: boolean
  credits: UserCredits | null
}

export default function StyleSection({
  styleOptions,
  tabs,
  selectedStyle,
  activeTab,
  onStyleSelect,
  onTabChange,
  onGenerate,
  isGenerating,
  credits
}: StyleSectionProps) {
  const { user, setShowSignModal } = useAppContext();
  const [showTurnstile, setShowTurnstile] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    console.log(credits);
  }, [credits]);

  const handleTurnstileVerification = (token: string) => {
    setIsVerifying(true);
    if (selectedStyle) {
      onGenerate(token, selectedStyle);
    }
    setShowTurnstile(false);
    setIsVerifying(false);
  };

  const handleTurnstileError = () => {
    setShowTurnstile(false);
    setIsVerifying(false);
  };

  const handleGenerate = () => {
    if (!user) {
      setShowSignModal(true);
      return;
    }
    setShowTurnstile(true);
  };

  return (
    <div className="bg-white rounded-lg p-4 h-full">
      <div className="flex space-x-4 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-3 py-1 ${
              activeTab === tab.id ? "font-medium border-b-2 border-black" : "text-gray-500"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1 mb-6">
        {styleOptions.map((style) => (
          <button
            key={style.id}
            onClick={() => onStyleSelect(style.id)}
            disabled={isGenerating}
            className={`flex flex-col items-center rounded-lg ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className={`rounded-xl overflow-hidden mb-1 transition-transform duration-200 hover:scale-105 hover:shadow-lg relative ${
              selectedStyle === style.id ? "outline-2 outline outline-black after:absolute after:inset-0 after:shadow-[inset_0_0_0_2px_white] after:rounded-xl after:pointer-events-none" : "outline-2 outline outline-transparent"
            }`}>
              <img
                src={style.image || "/placeholder.svg"}
                alt={style.name}
                className="w-full h-full object-cover w-16 h-16 md:w-[68px] md:h-[68px] rounded-xl"
              />
            </div>
            <span className="text-[10px]">{style.name}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-3">
        {user && (
          <div className="w-full flex items-center justify-between">
            <span className="text-xs text-gray-600 flex items-center gap-1">
              {typeof credits?.left_credits === 'number' && (
                <>
                  <Bean className="w-3 h-3 text-emerald-400" />
                  <span className="font-bold">{credits?.left_credits} Credits</span>
                </>
              )}
            </span>
            <Link href="/#pricing" className="text-xs text-blue-600 hover:text-blue-700">
              Get Credits
            </Link>
          </div>
        )}
      </div>

      <button
        onClick={handleGenerate}
        disabled={!selectedStyle || isVerifying || isGenerating}
        className={`w-full py-3 rounded-lg text-center text-sm font-medium flex items-center justify-center ${
          selectedStyle && !isVerifying && !isGenerating
            ? "bg-emerald-400 hover:bg-emerald-500 text-black"
            : "bg-gray-200 text-gray-500 cursor-not-allowed"
        }`}
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Generating...
          </>
        ) : isVerifying ? (
          "Verifying..."
        ) : (
          <>
            Generate <span className="flex items-center ml-1 gap-1">(1 <Bean className="w-4 h-4" />)</span>
          </>
        )}
      </button>

      {showTurnstile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-medium mb-4">
              Please complete the verification
            </h3>
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || ''}
              onSuccess={handleTurnstileVerification}
              onError={handleTurnstileError}
              onExpire={handleTurnstileError}
              className="mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  )
} 