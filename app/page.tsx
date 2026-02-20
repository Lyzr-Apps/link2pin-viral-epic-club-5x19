'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

import {
  HiOutlineHome,
  HiOutlineClock,
  HiOutlineCog6Tooth,
  HiOutlineClipboard,
  HiOutlineCheck,
  HiOutlineSparkles,
  HiOutlineLink,
  HiOutlineTag,
  HiOutlinePhoto,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineArrowPath,
  HiOutlineTrash,
  HiOutlineDocumentDuplicate,
  HiOutlineEye,
  HiOutlineBolt,
  HiOutlinePaintBrush,
  HiOutlineHashtag,
  HiOutlineExclamationTriangle,
  HiOutlineSquares2x2,
} from 'react-icons/hi2'

// ─── Types ──────────────────────────────────────────────────────────────────

interface ProductInfo {
  name: string
  brand: string
  price: string
  category: string
}

interface TitleOption {
  title: string
  style: string
}

interface EngagementBoost {
  hook_line: string
  cta_phrase: string
  board_suggestion: string
}

interface EnhancementRecommendations {
  composition: string
  color_adjustments: string
  text_overlay: string
  dimensions: string
  background: string
  brand_elements: string
}

interface AIPrompt {
  prompt_type: string
  prompt_text: string
  style_notes: string
}

interface ImageStrategy {
  enhancement_recommendations: EnhancementRecommendations
  ai_prompts: AIPrompt[]
  color_palette: string[]
  font_pairing: string
  mood_keywords: string[]
}

interface PinPackage {
  product_url: string
  product_info: ProductInfo
  titles: TitleOption[]
  short_description: string
  full_description: string
  tags: string[]
  hashtags: string[]
  engagement_boost: EngagementBoost
  image_strategy: ImageStrategy
}

interface HistoryEntry {
  id: string
  timestamp: string
  urls: string[]
  pinPackages: PinPackage[]
  firstProductName: string
}

interface Settings {
  defaultImageStyle: 'enhanced' | 'ai-generated' | 'both'
  defaultNiche: string
  batchSize: number
  exportFormat: 'plain' | 'markdown'
}

// ─── Constants ──────────────────────────────────────────────────────────────

const AGENT_ID = '69988431a6fa0c0e372ff8a1'

const DEFAULT_SETTINGS: Settings = {
  defaultImageStyle: 'both',
  defaultNiche: '',
  batchSize: 5,
  exportFormat: 'plain',
}

const SAMPLE_PIN_PACKAGES: PinPackage[] = [
  {
    product_url: 'https://example.com/wireless-earbuds-pro',
    product_info: {
      name: 'AirFlow Pro Wireless Earbuds',
      brand: 'SoundWave Audio',
      price: '$79.99',
      category: 'Electronics / Audio',
    },
    titles: [
      { title: 'These Earbuds Changed My Daily Commute Forever', style: 'Emotional Hook' },
      { title: 'AirFlow Pro: 40-Hour Battery Life Meets Studio Sound', style: 'Feature-Driven' },
      { title: '5 Reasons These $80 Earbuds Beat AirPods Pro', style: 'Listicle / Comparison' },
    ],
    short_description: 'Premium wireless earbuds with active noise cancellation, 40-hour battery, and crystal-clear audio. Perfect for commuters, gym-goers, and music lovers.',
    full_description: 'The AirFlow Pro Wireless Earbuds deliver studio-quality sound in a compact, ergonomic design. Featuring advanced active noise cancellation, a 40-hour extended battery life with the charging case, and IPX5 water resistance, these earbuds are built for life on the go.\n\nWhether you are powering through a workout, focusing during your commute, or unwinding with your favorite playlist, AirFlow Pro provides an immersive audio experience. The intuitive touch controls and seamless Bluetooth 5.3 connectivity make switching between devices effortless.\n\nAvailable in Midnight Black, Arctic White, and Sunset Rose.',
    tags: ['wireless earbuds', 'noise cancelling', 'bluetooth earbuds', 'gym accessories', 'tech gadgets', 'commuter essentials', 'gift ideas'],
    hashtags: ['#WirelessEarbuds', '#AirFlowPro', '#NoiseCancelling', '#TechFinds', '#AudioGear', '#GymEssentials', '#PinterestFinds'],
    engagement_boost: {
      hook_line: 'I never knew earbuds could sound THIS good until I tried these...',
      cta_phrase: 'Tap to discover your new favorite earbuds!',
      board_suggestion: 'Tech Must-Haves / Best Wireless Earbuds 2025',
    },
    image_strategy: {
      enhancement_recommendations: {
        composition: 'Flat lay on marble surface with lifestyle props (coffee cup, journal, phone)',
        color_adjustments: 'Boost warm tones, increase contrast by 15%, slight vignette',
        text_overlay: 'Bold sans-serif title top-left, price badge bottom-right with accent color',
        dimensions: '1000x1500px (2:3 ratio) for optimal Pinterest display',
        background: 'Clean gradient from warm beige to soft peach, or lifestyle in-ear shot',
        brand_elements: 'Small logo watermark bottom-center, brand color accent stripe',
      },
      ai_prompts: [
        {
          prompt_type: 'Product Showcase',
          prompt_text: 'Professional product photography of sleek wireless earbuds on a marble surface, warm sunset lighting, shallow depth of field, lifestyle props in background, editorial style, 2:3 aspect ratio',
          style_notes: 'Warm, inviting, premium feel. Avoid cold/clinical look.',
        },
        {
          prompt_type: 'Lifestyle Scene',
          prompt_text: 'Young professional wearing wireless earbuds while walking through a sunlit city street, candid lifestyle photography, warm golden hour lighting, shallow depth of field, 2:3 Pinterest format',
          style_notes: 'Natural, aspirational, relatable. Show the product in real-world use.',
        },
      ],
      color_palette: ['#F97316', '#FCD34D', '#1E293B', '#F8FAFC', '#FB923C'],
      font_pairing: 'Montserrat Bold (Headlines) + Inter Regular (Body)',
      mood_keywords: ['premium', 'warm', 'energetic', 'modern', 'lifestyle'],
    },
  },
  {
    product_url: 'https://example.com/organic-face-serum',
    product_info: {
      name: 'Glow Ritual Vitamin C Serum',
      brand: 'Botanica Skincare',
      price: '$34.00',
      category: 'Beauty / Skincare',
    },
    titles: [
      { title: 'The 30-Second Morning Ritual That Transformed My Skin', style: 'Story Hook' },
      { title: 'Organic Vitamin C Serum: Your Skin Will Thank You', style: 'Benefit-Focused' },
      { title: 'Dermatologist-Approved Glow Serum Under $35', style: 'Value + Authority' },
    ],
    short_description: 'Organic vitamin C face serum with hyaluronic acid and rosehip oil. Brightens, hydrates, and reduces fine lines for a natural glow.',
    full_description: 'Unlock your natural radiance with Glow Ritual Vitamin C Serum by Botanica Skincare. This lightweight, fast-absorbing formula combines 20% stabilized vitamin C with hyaluronic acid and cold-pressed rosehip oil.\n\nClinically tested and dermatologist-approved, it visibly reduces dark spots, evens skin tone, and boosts collagen production in just 4 weeks. Made with 95% organic ingredients, free from parabens, sulfates, and synthetic fragrances.\n\nPerfect as part of your morning skincare routine. Apply 3-4 drops to clean skin before moisturizer.',
    tags: ['skincare routine', 'vitamin c serum', 'organic beauty', 'glowing skin', 'anti-aging', 'natural skincare', 'beauty finds'],
    hashtags: ['#SkincareRoutine', '#VitaminCSerum', '#OrganicBeauty', '#GlowingSkin', '#CleanBeauty', '#PinterestBeauty', '#SkincareFinds'],
    engagement_boost: {
      hook_line: 'My dermatologist asked ME what I was using after 2 weeks of this serum...',
      cta_phrase: 'Save this pin for your next skincare haul!',
      board_suggestion: 'Skincare Routine / Clean Beauty Favorites',
    },
    image_strategy: {
      enhancement_recommendations: {
        composition: 'Product centered on soft linen fabric, surrounded by fresh oranges and botanical elements',
        color_adjustments: 'Enhance golden tones, soft warmth, slight bloom effect',
        text_overlay: 'Elegant script headline, clean price tag, "Organic" badge',
        dimensions: '1000x1500px (2:3 ratio) for optimal Pinterest display',
        background: 'Soft cream/linen texture with natural botanical accents',
        brand_elements: 'Minimal logo, nature-inspired color accents',
      },
      ai_prompts: [
        {
          prompt_type: 'Flatlay Beauty',
          prompt_text: 'Elegant flatlay of amber glass serum bottle on linen fabric, fresh orange slices, rosemary sprigs, soft natural lighting, beauty product photography, warm tones, 2:3 aspect ratio',
          style_notes: 'Clean, organic feel. Emphasize natural ingredients.',
        },
        {
          prompt_type: 'Application Shot',
          prompt_text: 'Close-up of woman applying golden serum drops to her face, dewy glowing skin, natural lighting from window, soft focus background, beauty editorial, 2:3 Pinterest format',
          style_notes: 'Focus on the glow and texture of the serum on skin.',
        },
      ],
      color_palette: ['#F59E0B', '#FEF3C7', '#92400E', '#FFFBEB', '#D97706'],
      font_pairing: 'Playfair Display (Headlines) + Lato Regular (Body)',
      mood_keywords: ['radiant', 'natural', 'luxurious', 'fresh', 'botanical'],
    },
  },
]

// ─── ErrorBoundary ──────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Utility: Copy Feedback ─────────────────────────────────────────────────

function useCopyFeedback() {
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({})

  const handleCopy = useCallback(async (text: string, key: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedStates(prev => ({ ...prev, [key]: true }))
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }))
      }, 2000)
    }
  }, [])

  return { copiedStates, handleCopy }
}

// ─── Utility: Format Pin for Copy ───────────────────────────────────────────

function formatPinForCopy(pkg: PinPackage): string {
  const info = pkg?.product_info
  const titles = Array.isArray(pkg?.titles) ? pkg.titles : []
  const tags = Array.isArray(pkg?.tags) ? pkg.tags : []
  const hashtags = Array.isArray(pkg?.hashtags) ? pkg.hashtags : []
  const boost = pkg?.engagement_boost
  const strategy = pkg?.image_strategy
  const recs = strategy?.enhancement_recommendations
  const prompts = Array.isArray(strategy?.ai_prompts) ? strategy.ai_prompts : []
  const palette = Array.isArray(strategy?.color_palette) ? strategy.color_palette : []
  const moods = Array.isArray(strategy?.mood_keywords) ? strategy.mood_keywords : []

  return `PINTEREST PIN PACKAGE
Product: ${info?.name ?? 'N/A'} by ${info?.brand ?? 'N/A'}
Price: ${info?.price ?? 'N/A'} | Category: ${info?.category ?? 'N/A'}

--- TITLE OPTIONS ---
${titles.map((t, i) => `${i + 1}. ${t?.title ?? ''} (${t?.style ?? ''})`).join('\n')}

--- SHORT DESCRIPTION ---
${pkg?.short_description ?? ''}

--- FULL DESCRIPTION ---
${pkg?.full_description ?? ''}

--- TAGS ---
${tags.join(', ')}

--- HASHTAGS ---
${hashtags.join(' ')}

--- ENGAGEMENT BOOST ---
Hook: ${boost?.hook_line ?? ''}
CTA: ${boost?.cta_phrase ?? ''}
Board: ${boost?.board_suggestion ?? ''}

--- IMAGE STRATEGY ---
Composition: ${recs?.composition ?? ''}
Color Adjustments: ${recs?.color_adjustments ?? ''}
Text Overlay: ${recs?.text_overlay ?? ''}
Dimensions: ${recs?.dimensions ?? ''}
Background: ${recs?.background ?? ''}
Brand Elements: ${recs?.brand_elements ?? ''}

--- AI IMAGE PROMPTS ---
${prompts.map((p, i) => `Prompt ${i + 1} (${p?.prompt_type ?? ''}): ${p?.prompt_text ?? ''}\nStyle: ${p?.style_notes ?? ''}`).join('\n\n')}

--- VISUAL ---
Colors: ${palette.join(', ')}
Fonts: ${strategy?.font_pairing ?? ''}
Mood: ${moods.join(', ')}`
}

// ─── Utility: Extract pin_packages from response ───────────────────────────

function extractPinPackages(result: any): PinPackage[] {
  if (!result) return []

  const data = result?.response?.result
  if (!data) return []

  // Try direct access
  if (Array.isArray(data?.pin_packages)) {
    return data.pin_packages
  }

  // Try nested result
  if (Array.isArray(data?.result?.pin_packages)) {
    return data.result.pin_packages
  }

  // Search top-level keys for arrays with product_url
  if (typeof data === 'object' && data !== null) {
    const keys = Object.keys(data)
    for (const key of keys) {
      const val = (data as Record<string, any>)[key]
      if (Array.isArray(val) && val.length > 0 && val[0]?.product_url) {
        return val
      }
    }
  }

  // Try raw_response parsing
  if (result?.raw_response) {
    try {
      const raw = JSON.parse(result.raw_response)
      const findPackages = (obj: any): PinPackage[] => {
        if (!obj || typeof obj !== 'object') return []
        if (Array.isArray(obj.pin_packages)) return obj.pin_packages
        if (obj.response?.pin_packages) return obj.response.pin_packages
        if (obj.result?.pin_packages) return obj.result.pin_packages
        if (obj.response?.result?.pin_packages) return obj.response.result.pin_packages
        for (const k of Object.keys(obj)) {
          if (typeof obj[k] === 'object' && obj[k]?.pin_packages) {
            return obj[k].pin_packages
          }
        }
        return []
      }
      return findPackages(raw)
    } catch {
      // ignore parse errors
    }
  }

  // Try parsing the text field if it contains JSON
  const textField = data?.text ?? result?.response?.message ?? ''
  if (typeof textField === 'string' && textField.includes('pin_packages')) {
    try {
      const jsonMatch = textField.match(/\{[\s\S]*"pin_packages"[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        if (Array.isArray(parsed?.pin_packages)) return parsed.pin_packages
      }
    } catch {
      // ignore
    }
  }

  return []
}

// ─── Inline Copy Button ─────────────────────────────────────────────────────

function CopyButton({
  text,
  copyKey,
  copiedStates,
  onCopy,
  size = 'sm',
  label,
}: {
  text: string
  copyKey: string
  copiedStates: Record<string, boolean>
  onCopy: (text: string, key: string) => void
  size?: 'sm' | 'md'
  label?: string
}) {
  const isCopied = copiedStates[copyKey] ?? false
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onCopy(text, copyKey)}
      className={cn(
        'gap-1 text-muted-foreground hover:text-foreground transition-colors',
        size === 'sm' ? 'h-7 px-2 text-xs' : 'h-8 px-3 text-sm'
      )}
    >
      {isCopied ? (
        <>
          <HiOutlineCheck className="h-3.5 w-3.5 text-green-600" />
          <span className="text-green-600">Copied!</span>
        </>
      ) : (
        <>
          <HiOutlineClipboard className="h-3.5 w-3.5" />
          {label && <span>{label}</span>}
        </>
      )}
    </Button>
  )
}

// ─── Color Swatch ───────────────────────────────────────────────────────────

function ColorSwatch({ color }: { color: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="w-8 h-8 rounded-lg border border-border shadow-sm cursor-pointer transition-transform hover:scale-110"
            style={{ backgroundColor: color }}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-mono text-xs">{color}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

// ─── Skeleton Loader ────────────────────────────────────────────────────────

function PinCardSkeleton() {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-64 mt-2" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-22 rounded-full" />
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Pin Result Card ────────────────────────────────────────────────────────

function PinResultCard({
  pkg,
  index,
  expandedCards,
  expandedImageStrategy,
  copiedStates,
  onCopy,
  onToggleCard,
  onToggleImageStrategy,
  onRegenerate,
}: {
  pkg: PinPackage
  index: number
  expandedCards: Record<number, boolean>
  expandedImageStrategy: Record<number, boolean>
  copiedStates: Record<string, boolean>
  onCopy: (text: string, key: string) => void
  onToggleCard: (index: number) => void
  onToggleImageStrategy: (index: number) => void
  onRegenerate: (url: string) => void
}) {
  const info = pkg?.product_info
  const titles = Array.isArray(pkg?.titles) ? pkg.titles : []
  const tags = Array.isArray(pkg?.tags) ? pkg.tags : []
  const hashtags = Array.isArray(pkg?.hashtags) ? pkg.hashtags : []
  const boost = pkg?.engagement_boost
  const strategy = pkg?.image_strategy
  const recs = strategy?.enhancement_recommendations
  const prompts = Array.isArray(strategy?.ai_prompts) ? strategy.ai_prompts : []
  const palette = Array.isArray(strategy?.color_palette) ? strategy.color_palette : []
  const moods = Array.isArray(strategy?.mood_keywords) ? strategy.mood_keywords : []
  const isExpanded = expandedCards[index] ?? true
  const isImageExpanded = expandedImageStrategy[index] ?? false

  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md transition-all">
      {/* Card Header */}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold tracking-tight leading-relaxed truncate">
              {info?.name ?? 'Untitled Product'}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {info?.brand && (
                <Badge variant="secondary" className="text-xs font-medium">
                  {info.brand}
                </Badge>
              )}
              {info?.price && (
                <Badge className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold">
                  {info.price}
                </Badge>
              )}
              {info?.category && (
                <Badge variant="outline" className="text-xs">
                  {info.category}
                </Badge>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleCard(index)}
            className="h-8 w-8 p-0 shrink-0"
          >
            {isExpanded ? (
              <HiOutlineChevronUp className="h-4 w-4" />
            ) : (
              <HiOutlineChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
        {pkg?.product_url && (
          <a
            href={pkg.product_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
          >
            <HiOutlineLink className="h-3 w-3" />
            <span className="truncate max-w-xs">{pkg.product_url}</span>
          </a>
        )}
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-5 pt-0">
          <Separator className="bg-border/50" />

          {/* Titles Section */}
          <div>
            <h4 className="text-sm font-semibold tracking-tight mb-3 flex items-center gap-2">
              <HiOutlineSparkles className="h-4 w-4 text-primary" />
              Title Options
            </h4>
            <div className="space-y-2">
              {titles.map((t, i) => (
                <div
                  key={`title-${index}-${i}`}
                  className="flex items-center justify-between gap-2 bg-secondary/40 rounded-lg px-3 py-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-relaxed">{t?.title ?? ''}</p>
                    <Badge variant="outline" className="text-[10px] mt-1 font-normal">
                      {t?.style ?? ''}
                    </Badge>
                  </div>
                  <CopyButton
                    text={t?.title ?? ''}
                    copyKey={`title-${index}-${i}`}
                    copiedStates={copiedStates}
                    onCopy={onCopy}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Descriptions Section */}
          <div>
            <h4 className="text-sm font-semibold tracking-tight mb-3 flex items-center gap-2">
              <HiOutlineDocumentDuplicate className="h-4 w-4 text-primary" />
              Descriptions
            </h4>
            {/* Short Description */}
            <div className="bg-secondary/40 rounded-lg px-3 py-3 mb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Short</span>
                  <p className="text-sm leading-relaxed mt-0.5">{pkg?.short_description ?? ''}</p>
                </div>
                <CopyButton
                  text={pkg?.short_description ?? ''}
                  copyKey={`short-desc-${index}`}
                  copiedStates={copiedStates}
                  onCopy={onCopy}
                />
              </div>
            </div>
            {/* Full Description */}
            <Collapsible>
              <div className="bg-secondary/40 rounded-lg px-3 py-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Full Description</span>
                  <div className="flex items-center gap-1">
                    <CopyButton
                      text={pkg?.full_description ?? ''}
                      copyKey={`full-desc-${index}`}
                      copiedStates={copiedStates}
                      onCopy={onCopy}
                    />
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground">
                        <HiOutlineEye className="h-3.5 w-3.5 mr-1" />
                        Expand
                      </Button>
                    </CollapsibleTrigger>
                  </div>
                </div>
                <p className="text-sm leading-relaxed mt-1 line-clamp-2">{pkg?.full_description ?? ''}</p>
                <CollapsibleContent>
                  <p className="text-sm leading-relaxed mt-1 whitespace-pre-line">{pkg?.full_description ?? ''}</p>
                </CollapsibleContent>
              </div>
            </Collapsible>
          </div>

          {/* Tags */}
          <div>
            <h4 className="text-sm font-semibold tracking-tight mb-3 flex items-center gap-2">
              <HiOutlineTag className="h-4 w-4 text-primary" />
              Tags
              <CopyButton
                text={tags.join(', ')}
                copyKey={`tags-${index}`}
                copiedStates={copiedStates}
                onCopy={onCopy}
                label="Copy All"
              />
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag, i) => (
                <Badge key={`tag-${index}-${i}`} variant="secondary" className="text-xs font-normal px-2.5 py-0.5">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <h4 className="text-sm font-semibold tracking-tight mb-3 flex items-center gap-2">
              <HiOutlineHashtag className="h-4 w-4 text-primary" />
              Hashtags
              <CopyButton
                text={hashtags.join(' ')}
                copyKey={`hashtags-${index}`}
                copiedStates={copiedStates}
                onCopy={onCopy}
                label="Copy All"
              />
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((ht, i) => (
                <Badge key={`ht-${index}-${i}`} className="bg-primary/10 text-primary border-primary/20 text-xs font-normal px-2.5 py-0.5">
                  {ht}
                </Badge>
              ))}
            </div>
          </div>

          {/* Engagement Boost */}
          <div>
            <h4 className="text-sm font-semibold tracking-tight mb-3 flex items-center gap-2">
              <HiOutlineBolt className="h-4 w-4 text-primary" />
              Engagement Boost
            </h4>
            <div className="space-y-2">
              <div className="bg-secondary/40 rounded-lg px-3 py-2.5 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Hook Line</span>
                  <p className="text-sm leading-relaxed mt-0.5 italic">{boost?.hook_line ?? ''}</p>
                </div>
                <CopyButton text={boost?.hook_line ?? ''} copyKey={`hook-${index}`} copiedStates={copiedStates} onCopy={onCopy} />
              </div>
              <div className="bg-secondary/40 rounded-lg px-3 py-2.5 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">CTA Phrase</span>
                  <p className="text-sm leading-relaxed mt-0.5 font-medium">{boost?.cta_phrase ?? ''}</p>
                </div>
                <CopyButton text={boost?.cta_phrase ?? ''} copyKey={`cta-${index}`} copiedStates={copiedStates} onCopy={onCopy} />
              </div>
              <div className="bg-secondary/40 rounded-lg px-3 py-2.5 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Board Suggestion</span>
                  <p className="text-sm leading-relaxed mt-0.5">{boost?.board_suggestion ?? ''}</p>
                </div>
                <CopyButton text={boost?.board_suggestion ?? ''} copyKey={`board-${index}`} copiedStates={copiedStates} onCopy={onCopy} />
              </div>
            </div>
          </div>

          {/* Image Strategy - Collapsible */}
          <div>
            <button
              onClick={() => onToggleImageStrategy(index)}
              className="flex items-center gap-2 w-full text-left group"
            >
              <HiOutlinePhoto className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold tracking-tight flex-1">Image Strategy</h4>
              {isImageExpanded ? (
                <HiOutlineChevronUp className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              ) : (
                <HiOutlineChevronDown className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              )}
            </button>

            {isImageExpanded && (
              <div className="mt-3 space-y-4">
                {/* Enhancement Recommendations */}
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Enhancement Recommendations</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    {[
                      { label: 'Composition', value: recs?.composition },
                      { label: 'Color Adjustments', value: recs?.color_adjustments },
                      { label: 'Text Overlay', value: recs?.text_overlay },
                      { label: 'Dimensions', value: recs?.dimensions },
                      { label: 'Background', value: recs?.background },
                      { label: 'Brand Elements', value: recs?.brand_elements },
                    ].map((item, i) => (
                      <div key={`rec-${index}-${i}`} className="bg-secondary/30 rounded-lg px-3 py-2">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{item.label}</span>
                        <p className="text-xs leading-relaxed mt-0.5">{item.value ?? ''}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Prompts */}
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI Image Prompts</span>
                  <div className="space-y-2 mt-2">
                    {prompts.map((p, i) => (
                      <div key={`prompt-${index}-${i}`} className="bg-secondary/30 rounded-lg px-3 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <Badge variant="outline" className="text-[10px] font-normal mb-1.5">
                              {p?.prompt_type ?? ''}
                            </Badge>
                            <p className="text-xs leading-relaxed">{p?.prompt_text ?? ''}</p>
                            {p?.style_notes && (
                              <p className="text-[11px] text-muted-foreground mt-1 italic">
                                Style: {p.style_notes}
                              </p>
                            )}
                          </div>
                          <CopyButton
                            text={p?.prompt_text ?? ''}
                            copyKey={`prompt-${index}-${i}`}
                            copiedStates={copiedStates}
                            onCopy={onCopy}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Color Palette */}
                {palette.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Color Palette</span>
                    <div className="flex items-center gap-2 mt-2">
                      {palette.map((color, i) => (
                        <ColorSwatch key={`color-${index}-${i}`} color={color} />
                      ))}
                      <CopyButton
                        text={palette.join(', ')}
                        copyKey={`palette-${index}`}
                        copiedStates={copiedStates}
                        onCopy={onCopy}
                      />
                    </div>
                  </div>
                )}

                {/* Font Pairing */}
                {strategy?.font_pairing && (
                  <div className="bg-secondary/30 rounded-lg px-3 py-2">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Font Pairing</span>
                    <p className="text-xs leading-relaxed mt-0.5">{strategy.font_pairing}</p>
                  </div>
                )}

                {/* Mood Keywords */}
                {moods.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mood Keywords</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {moods.map((mood, i) => (
                        <Badge key={`mood-${index}-${i}`} variant="outline" className="text-xs font-normal capitalize">
                          {mood}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      )}

      {/* Card Footer */}
      {isExpanded && (
        <CardFooter className="flex items-center gap-2 pt-0 pb-4 px-6">
          <Button
            onClick={() => onCopy(formatPinForCopy(pkg), `full-pin-${index}`)}
            variant="default"
            size="sm"
            className="gap-1.5"
          >
            {(copiedStates[`full-pin-${index}`] ?? false) ? (
              <>
                <HiOutlineCheck className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <HiOutlineDocumentDuplicate className="h-4 w-4" />
                Copy Entire Pin
              </>
            )}
          </Button>
          <Button
            onClick={() => onRegenerate(pkg?.product_url ?? '')}
            variant="outline"
            size="sm"
            className="gap-1.5"
          >
            <HiOutlineArrowPath className="h-4 w-4" />
            Generate Variations
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

// ─── Dashboard Screen ───────────────────────────────────────────────────────

function DashboardScreen({
  urls,
  setUrls,
  imageStyle,
  setImageStyle,
  nicheContext,
  setNicheContext,
  isGenerating,
  pinPackages,
  error,
  expandedCards,
  expandedImageStrategy,
  copiedStates,
  showSampleData,
  onGenerate,
  onCopy,
  onToggleCard,
  onToggleImageStrategy,
  onRegenerate,
}: {
  urls: string
  setUrls: (v: string) => void
  imageStyle: 'enhanced' | 'ai-generated' | 'both'
  setImageStyle: (v: 'enhanced' | 'ai-generated' | 'both') => void
  nicheContext: string
  setNicheContext: (v: string) => void
  isGenerating: boolean
  pinPackages: PinPackage[]
  error: string | null
  expandedCards: Record<number, boolean>
  expandedImageStrategy: Record<number, boolean>
  copiedStates: Record<string, boolean>
  showSampleData: boolean
  onGenerate: () => void
  onCopy: (text: string, key: string) => void
  onToggleCard: (index: number) => void
  onToggleImageStrategy: (index: number) => void
  onRegenerate: (url: string) => void
}) {
  const displayPackages = showSampleData && pinPackages.length === 0 ? SAMPLE_PIN_PACKAGES : pinPackages
  const urlCount = urls.split(/[\n,]+/).map(u => u.trim()).filter(Boolean).length

  return (
    <div className="space-y-6">
      {/* URL Input Card */}
      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
            <HiOutlineLink className="h-5 w-5 text-primary" />
            Product URLs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Textarea
              placeholder={"Paste product URLs here...\nOne URL per line, or comma-separated"}
              value={urls}
              onChange={(e) => setUrls(e.target.value)}
              className="min-h-[100px] resize-y bg-background/50 border-border/50 focus:border-primary/50 text-sm leading-relaxed"
            />
            {urlCount > 0 && (
              <p className="text-xs text-muted-foreground mt-1.5">
                {urlCount} URL{urlCount !== 1 ? 's' : ''} detected
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Image Style</Label>
              <Select value={imageStyle} onValueChange={(v: string) => setImageStyle(v as 'enhanced' | 'ai-generated' | 'both')}>
                <SelectTrigger className="bg-background/50 border-border/50 h-9 text-sm">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enhanced">Enhanced Photo</SelectItem>
                  <SelectItem value="ai-generated">AI Generated</SelectItem>
                  <SelectItem value="both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Niche / Category (optional)</Label>
              <Input
                placeholder="e.g. Fashion, Tech, Home Decor"
                value={nicheContext}
                onChange={(e) => setNicheContext(e.target.value)}
                className="bg-background/50 border-border/50 h-9 text-sm"
              />
            </div>
          </div>

          <Button
            onClick={onGenerate}
            disabled={isGenerating || !urls.trim()}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-lg py-4 rounded-[var(--radius)] shadow-lg transition-all hover:shadow-xl disabled:opacity-50 h-auto"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <HiOutlineArrowPath className="h-5 w-5 animate-spin" />
                Generating Pin Packages...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <HiOutlineSparkles className="h-5 w-5" />
                Generate Pins
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="py-4 flex items-center gap-3">
            <HiOutlineExclamationTriangle className="h-5 w-5 text-destructive shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HiOutlineArrowPath className="h-4 w-4 animate-spin text-primary" />
            <span>Analyzing products and generating content...</span>
          </div>
          <PinCardSkeleton />
          <PinCardSkeleton />
        </div>
      )}

      {/* Results */}
      {!isGenerating && displayPackages.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
              {showSampleData && pinPackages.length === 0
                ? 'Sample Results'
                : `${displayPackages.length} Pin Package${displayPackages.length !== 1 ? 's' : ''} Generated`}
            </h3>
          </div>
          {displayPackages.map((pkg, i) => (
            <PinResultCard
              key={`pin-${i}`}
              pkg={pkg}
              index={i}
              expandedCards={expandedCards}
              expandedImageStrategy={expandedImageStrategy}
              copiedStates={copiedStates}
              onCopy={onCopy}
              onToggleCard={onToggleCard}
              onToggleImageStrategy={onToggleImageStrategy}
              onRegenerate={onRegenerate}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isGenerating && displayPackages.length === 0 && !error && (
        <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
          <CardContent className="py-12 text-center">
            <HiOutlineSparkles className="h-12 w-12 text-primary/30 mx-auto mb-4" />
            <h3 className="text-base font-semibold tracking-tight mb-1">Ready to create Pinterest Pins</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Paste one or more product URLs above and click Generate Pins to create
              optimized Pinterest content packages with titles, descriptions, tags, and visual strategy.
            </p>
            <p className="text-xs text-muted-foreground mt-3">
              Toggle "Sample Data" in the header to preview what results look like.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ─── History Screen ─────────────────────────────────────────────────────────

function HistoryScreen({
  history,
  onLoadUrls,
  onClearHistory,
  copiedStates,
  onCopy,
}: {
  history: HistoryEntry[]
  onLoadUrls: (urls: string[]) => void
  onClearHistory: () => void
  copiedStates: Record<string, boolean>
  onCopy: (text: string, key: string) => void
}) {
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({})

  const toggleEntry = (id: string) => {
    setExpandedEntries(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">Generation History</h2>
        {history.length > 0 && (
          <Button variant="outline" size="sm" onClick={onClearHistory} className="gap-1.5 text-destructive hover:text-destructive">
            <HiOutlineTrash className="h-4 w-4" />
            Clear History
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
          <CardContent className="py-12 text-center">
            <HiOutlineClock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-base font-semibold tracking-tight mb-1">No history yet</h3>
            <p className="text-sm text-muted-foreground">
              Your generated pin packages will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => {
            const isExpanded = expandedEntries[entry.id] ?? false
            return (
              <Card key={entry.id} className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold tracking-tight truncate">{entry.firstProductName || 'Untitled'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <Badge variant="secondary" className="text-[10px]">
                          {entry.urls.length} URL{entry.urls.length !== 1 ? 's' : ''}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {Array.isArray(entry.pinPackages) ? entry.pinPackages.length : 0} pins
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onLoadUrls(entry.urls)}
                        className="gap-1 text-xs h-7"
                      >
                        <HiOutlineArrowPath className="h-3 w-3" />
                        Re-use
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleEntry(entry.id)}
                        className="h-7 w-7 p-0"
                      >
                        {isExpanded ? (
                          <HiOutlineChevronUp className="h-4 w-4" />
                        ) : (
                          <HiOutlineChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {isExpanded && Array.isArray(entry.pinPackages) && (
                  <CardContent className="pt-0 space-y-3">
                    <Separator className="bg-border/50" />
                    {entry.pinPackages.map((pkg, i) => (
                      <div key={`hist-pkg-${entry.id}-${i}`} className="bg-secondary/30 rounded-lg p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{pkg?.product_info?.name ?? 'N/A'}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {pkg?.product_info?.brand ?? ''} {pkg?.product_info?.price ? `| ${pkg.product_info.price}` : ''}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{pkg?.short_description ?? ''}</p>
                          </div>
                          <CopyButton
                            text={formatPinForCopy(pkg)}
                            copyKey={`hist-${entry.id}-${i}`}
                            copiedStates={copiedStates}
                            onCopy={onCopy}
                            label="Copy"
                          />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Settings Screen ────────────────────────────────────────────────────────

function SettingsScreen({
  settings,
  onUpdateSettings,
}: {
  settings: Settings
  onUpdateSettings: (updates: Partial<Settings>) => void
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">Settings</h2>

      <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-md">
        <CardContent className="space-y-6 pt-6">
          {/* Default Image Style */}
          <div>
            <Label className="text-sm font-medium mb-1.5 block">Default Image Style</Label>
            <Select
              value={settings.defaultImageStyle}
              onValueChange={(v: string) => onUpdateSettings({ defaultImageStyle: v as 'enhanced' | 'ai-generated' | 'both' })}
            >
              <SelectTrigger className="bg-background/50 border-border/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enhanced">Enhanced Photo</SelectItem>
                <SelectItem value="ai-generated">AI Generated</SelectItem>
                <SelectItem value="both">Both</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Applied to new generation requests by default.</p>
          </div>

          <Separator className="bg-border/50" />

          {/* Default Niche */}
          <div>
            <Label className="text-sm font-medium mb-1.5 block">Default Niche / Category</Label>
            <Input
              placeholder="e.g. Fashion, Tech, Home Decor"
              value={settings.defaultNiche}
              onChange={(e) => onUpdateSettings({ defaultNiche: e.target.value })}
              className="bg-background/50 border-border/50"
            />
            <p className="text-xs text-muted-foreground mt-1">Pre-fills the niche context for every new request.</p>
          </div>

          <Separator className="bg-border/50" />

          {/* Batch Size */}
          <div>
            <Label className="text-sm font-medium mb-1.5 block">Batch Size</Label>
            <Select
              value={String(settings.batchSize)}
              onValueChange={(v: string) => onUpdateSettings({ batchSize: parseInt(v, 10) })}
            >
              <SelectTrigger className="bg-background/50 border-border/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 URLs per batch</SelectItem>
                <SelectItem value="10">10 URLs per batch</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Maximum number of URLs processed at once.</p>
          </div>

          <Separator className="bg-border/50" />

          {/* Export Format */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Export Format</Label>
            <div className="flex gap-3">
              <Button
                variant={settings.exportFormat === 'plain' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onUpdateSettings({ exportFormat: 'plain' })}
              >
                Plain Text
              </Button>
              <Button
                variant={settings.exportFormat === 'markdown' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onUpdateSettings({ exportFormat: 'markdown' })}
              >
                Markdown
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">Controls how content is formatted when copied.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Agent Status Section ───────────────────────────────────────────────────

function AgentStatusSection({ activeAgentId, isGenerating }: { activeAgentId: string | null; isGenerating: boolean }) {
  const agents = [
    { id: AGENT_ID, name: 'Pin Generation Coordinator', purpose: 'Coordinates the full Pinterest pin creation workflow' },
    { id: 'sub-1', name: 'Product Research Agent', purpose: 'Analyzes product URLs to extract details' },
    { id: 'sub-2', name: 'Content Engine Agent', purpose: 'Generates titles, descriptions, and tags' },
    { id: 'sub-3', name: 'Visual Strategy Agent', purpose: 'Creates image strategy and AI prompts' },
  ]

  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-[var(--radius)] shadow-sm">
      <CardContent className="py-3 px-4">
        <div className="flex items-center gap-2 mb-2">
          <HiOutlineSquares2x2 className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold tracking-tight uppercase text-muted-foreground">Agents</span>
        </div>
        <div className="space-y-1.5">
          {agents.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2">
              <div
                className={cn(
                  'w-1.5 h-1.5 rounded-full shrink-0 transition-colors',
                  isGenerating && activeAgentId === AGENT_ID
                    ? 'bg-green-500 animate-pulse'
                    : 'bg-muted-foreground/30'
                )}
              />
              <span className="text-[11px] font-medium truncate">{agent.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main Page Component ────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'settings'>('dashboard')

  // Dashboard state
  const [urls, setUrls] = useState('')
  const [imageStyle, setImageStyle] = useState<'enhanced' | 'ai-generated' | 'both'>('both')
  const [nicheContext, setNicheContext] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [pinPackages, setPinPackages] = useState<PinPackage[]>([])
  const [error, setError] = useState<string | null>(null)
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({})
  const [expandedImageStrategy, setExpandedImageStrategy] = useState<Record<number, boolean>>({})
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // History & Settings
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)

  // Copy feedback
  const { copiedStates, handleCopy } = useCopyFeedback()

  // Load history and settings from localStorage
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('link2pin-history')
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
    try {
      const savedSettings = localStorage.getItem('link2pin-settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') {
          setSettings(prev => ({ ...prev, ...parsed }))
          // Apply saved defaults
          if (parsed.defaultImageStyle) setImageStyle(parsed.defaultImageStyle)
          if (parsed.defaultNiche) setNicheContext(parsed.defaultNiche)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((newHistory: HistoryEntry[]) => {
    setHistory(newHistory)
    try {
      localStorage.setItem('link2pin-history', JSON.stringify(newHistory))
    } catch {
      // ignore
    }
  }, [])

  // Save settings to localStorage
  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => {
      const newSettings = { ...prev, ...updates }
      try {
        localStorage.setItem('link2pin-settings', JSON.stringify(newSettings))
      } catch {
        // ignore
      }
      return newSettings
    })
  }, [])

  // Generate handler
  const handleGenerate = useCallback(async () => {
    if (!urls.trim()) return

    setIsGenerating(true)
    setError(null)
    setPinPackages([])
    setActiveAgentId(AGENT_ID)

    const urlList = urls.split(/[\n,]+/).map(u => u.trim()).filter(Boolean)

    const message = `Generate Pinterest Pin content packages for the following product URLs:
${urlList.map((u, i) => `${i + 1}. ${u}`).join('\n')}

Preferences:
- Image Style: ${imageStyle}
${nicheContext ? `- Niche/Category Context: ${nicheContext}` : ''}

Process each URL and return a complete pin_packages array with one entry per product.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      const packages = extractPinPackages(result)

      if (packages.length > 0) {
        setPinPackages(packages)
        // Expand all cards by default
        const expanded: Record<number, boolean> = {}
        packages.forEach((_, i) => { expanded[i] = true })
        setExpandedCards(expanded)

        // Save to history
        const newEntry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          timestamp: new Date().toISOString(),
          urls: urlList,
          pinPackages: packages,
          firstProductName: packages[0]?.product_info?.name ?? 'Untitled',
        }
        saveHistory([newEntry, ...history].slice(0, 50))
      } else {
        setError('No pin packages were generated. The agent may not have returned data in the expected format. Please try again.')
      }
    } catch (err) {
      setError('Failed to generate pins. Please check your URLs and try again.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [urls, imageStyle, nicheContext, history, saveHistory])

  // Regenerate for a single URL
  const handleRegenerate = useCallback((url: string) => {
    if (url) {
      setUrls(url)
      // Trigger generation on next tick
      setTimeout(() => {
        const btn = document.querySelector('[data-generate-btn]') as HTMLButtonElement | null
        if (btn) btn.click()
      }, 100)
    }
  }, [])

  // Toggle handlers
  const toggleCard = useCallback((index: number) => {
    setExpandedCards(prev => ({ ...prev, [index]: !(prev[index] ?? true) }))
  }, [])

  const toggleImageStrategy = useCallback((index: number) => {
    setExpandedImageStrategy(prev => ({ ...prev, [index]: !prev[index] }))
  }, [])

  // Load URLs from history
  const loadUrlsFromHistory = useCallback((historyUrls: string[]) => {
    setUrls(historyUrls.join('\n'))
    setActiveTab('dashboard')
  }, [])

  // Clear history
  const clearHistory = useCallback(() => {
    saveHistory([])
  }, [saveHistory])

  // Sidebar navigation items
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: HiOutlineHome },
    { key: 'history' as const, label: 'History', icon: HiOutlineClock },
    { key: 'settings' as const, label: 'Settings', icon: HiOutlineCog6Tooth },
  ]

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen bg-background text-foreground font-sans"
        style={{
          background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)',
        }}
      >
        {/* Fixed Top Header */}
        <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-[16px] bg-background/80 border-b border-border/50 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-14">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <HiOutlinePaintBrush className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-base font-semibold tracking-tight leading-none">Link2Pin</h1>
                <p className="text-[11px] text-muted-foreground leading-none mt-0.5">Product URL to Pinterest Pin Generator</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>
        </header>

        {/* Layout: Sidebar + Main */}
        <div className="flex pt-14 min-h-screen">
          {/* Compact Left Sidebar */}
          <aside className="hidden md:flex flex-col w-56 border-r border-border/50 bg-background/40 backdrop-blur-[16px] fixed top-14 bottom-0 left-0 z-40">
            <nav className="flex-1 py-4 px-3 space-y-1">
              {navItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    'flex items-center gap-3 w-full px-3 py-2.5 rounded-[var(--radius)] text-sm font-medium transition-all',
                    activeTab === key
                      ? 'bg-primary/10 text-primary shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {label}
                </button>
              ))}
            </nav>

            {/* Agent Status at bottom of sidebar */}
            <div className="p-3 mt-auto">
              <AgentStatusSection activeAgentId={activeAgentId} isGenerating={isGenerating} />
            </div>
          </aside>

          {/* Mobile Bottom Nav */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-[16px] border-t border-border/50">
            <div className="flex items-center justify-around py-2">
              {navItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors',
                    activeTab === key ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <main className="flex-1 md:ml-56 pb-20 md:pb-6">
            <ScrollArea className="h-[calc(100vh-3.5rem)]">
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
                {activeTab === 'dashboard' && (
                  <DashboardScreen
                    urls={urls}
                    setUrls={setUrls}
                    imageStyle={imageStyle}
                    setImageStyle={setImageStyle}
                    nicheContext={nicheContext}
                    setNicheContext={setNicheContext}
                    isGenerating={isGenerating}
                    pinPackages={pinPackages}
                    error={error}
                    expandedCards={expandedCards}
                    expandedImageStrategy={expandedImageStrategy}
                    copiedStates={copiedStates}
                    showSampleData={showSampleData}
                    onGenerate={handleGenerate}
                    onCopy={handleCopy}
                    onToggleCard={toggleCard}
                    onToggleImageStrategy={toggleImageStrategy}
                    onRegenerate={handleRegenerate}
                  />
                )}

                {activeTab === 'history' && (
                  <HistoryScreen
                    history={history}
                    onLoadUrls={loadUrlsFromHistory}
                    onClearHistory={clearHistory}
                    copiedStates={copiedStates}
                    onCopy={handleCopy}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsScreen
                    settings={settings}
                    onUpdateSettings={updateSettings}
                  />
                )}

                {/* Agent Info for mobile - only on dashboard */}
                {activeTab === 'dashboard' && (
                  <div className="md:hidden mt-6">
                    <AgentStatusSection activeAgentId={activeAgentId} isGenerating={isGenerating} />
                  </div>
                )}
              </div>
            </ScrollArea>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
