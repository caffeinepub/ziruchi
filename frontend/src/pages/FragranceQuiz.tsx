import { useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import { ChevronRight, RotateCcw, ShoppingCart } from 'lucide-react';
import { useAllProducts, useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { formatPrice, getProductImage } from '../utils/productImages';
import { FragranceType, ProductCategory } from '../backend';
import { toast } from 'sonner';

interface QuizQuestion {
  id: string;
  question: string;
  options: { label: string; value: string; emoji: string }[];
}

const questions: QuizQuestion[] = [
  {
    id: 'mood',
    question: 'What mood do you want to express?',
    options: [
      { label: 'Energetic', value: 'energetic', emoji: '⚡' },
      { label: 'Romantic', value: 'romantic', emoji: '🌹' },
      { label: 'Sophisticated', value: 'sophisticated', emoji: '👑' },
      { label: 'Fresh & Clean', value: 'fresh', emoji: '🌿' },
    ],
  },
  {
    id: 'occasion',
    question: 'What is the primary occasion?',
    options: [
      { label: 'Daily Wear', value: 'daily', emoji: '☀️' },
      { label: 'Party & Events', value: 'party', emoji: '🎉' },
      { label: 'Office & Work', value: 'office', emoji: '💼' },
      { label: 'Gifting', value: 'gifting', emoji: '🎁' },
    ],
  },
  {
    id: 'intensity',
    question: 'How intense do you prefer your fragrance?',
    options: [
      { label: 'Light & Subtle', value: 'light', emoji: '🌸' },
      { label: 'Medium', value: 'medium', emoji: '🌺' },
      { label: 'Strong & Bold', value: 'strong', emoji: '🔥' },
      { label: 'Very Long-lasting', value: 'longlasting', emoji: '⏳' },
    ],
  },
  {
    id: 'notes',
    question: 'Which fragrance family appeals to you?',
    options: [
      { label: 'Floral & Sweet', value: 'floral', emoji: '🌷' },
      { label: 'Woody & Earthy', value: 'woody', emoji: '🌲' },
      { label: 'Citrus & Fresh', value: 'citrus', emoji: '🍋' },
      { label: 'Spicy & Oriental', value: 'oriental', emoji: '🌶️' },
    ],
  },
];

function getRecommendedFragranceType(answers: Record<string, string>): FragranceType {
  const noteMap: Record<string, FragranceType> = {
    floral: FragranceType.floral,
    woody: FragranceType.woody,
    citrus: FragranceType.citrus,
    oriental: FragranceType.oriental,
  };
  if (answers.notes && noteMap[answers.notes]) return noteMap[answers.notes];

  const moodMap: Record<string, FragranceType> = {
    energetic: FragranceType.fresh,
    romantic: FragranceType.floral,
    sophisticated: FragranceType.oriental,
    fresh: FragranceType.citrus,
  };
  return moodMap[answers.mood] ?? FragranceType.fresh;
}

function getRecommendedCategory(answers: Record<string, string>): ProductCategory {
  if (answers.intensity === 'longlasting' || answers.mood === 'sophisticated') {
    return ProductCategory.luxuryAttar;
  }
  if (answers.intensity === 'light') return ProductCategory.bodyMist;
  if (answers.occasion === 'gifting') return ProductCategory.comboPack;
  if (answers.intensity === 'strong') return ProductCategory.eauDeParfum;
  return ProductCategory.eauDeToilette;
}

export default function FragranceQuiz() {
  const router = useRouter();
  const { identity } = useInternetIdentity();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const { data: allProducts } = useAllProducts();
  const addToCart = useAddToCart();

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (currentStep < questions.length - 1) {
      setTimeout(() => setCurrentStep(s => s + 1), 300);
    } else {
      setTimeout(() => setShowResult(true), 300);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResult(false);
  };

  const getRecommendedProduct = () => {
    if (!allProducts) return null;
    const targetType = getRecommendedFragranceType(answers);
    const targetCategory = getRecommendedCategory(answers);

    // Try exact match first
    let match = allProducts.find(
      p => p.fragranceType === targetType && p.category === targetCategory
    );
    // Fallback: match by fragrance type
    if (!match) match = allProducts.find(p => p.fragranceType === targetType);
    // Fallback: match by category
    if (!match) match = allProducts.find(p => p.category === targetCategory);
    // Final fallback
    return match ?? allProducts[0] ?? null;
  };

  const handleAddToCart = async (productId: bigint) => {
    if (!identity) {
      toast.error('Please login to add to cart');
      return;
    }
    try {
      await addToCart.mutateAsync({ productId, quantity: 1n });
      toast.success('Added to cart!');
    } catch (err: unknown) {
      toast.error((err as Error)?.message || 'Failed to add to cart');
    }
  };

  const recommendedProduct = showResult ? getRecommendedProduct() : null;
  const progress = ((currentStep + (showResult ? 1 : 0)) / questions.length) * 100;

  if (showResult && recommendedProduct) {
    return (
      <div className="page-fade-in px-4 pt-6 pb-4">
        <div className="text-center mb-6">
          <p className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase mb-2">Your Result</p>
          <h1 className="font-playfair text-2xl font-bold text-foreground">Your Signature Scent</h1>
          <p className="font-inter text-sm text-muted-foreground mt-1">
            Based on your preferences, we recommend:
          </p>
        </div>

        {/* Product Card */}
        <div className="card-luxury rounded-2xl overflow-hidden mb-6 border border-gold/30">
          <div className="aspect-square bg-luxury-black">
            <img
              src={getProductImage(recommendedProduct.category)}
              alt={recommendedProduct.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="font-inter text-[10px] text-gold uppercase tracking-wider">
                {recommendedProduct.fragranceType}
              </span>
              <span className="font-inter text-[10px] text-muted-foreground">
                {recommendedProduct.longevity}
              </span>
            </div>
            <h2 className="font-playfair text-xl font-bold text-foreground mb-1">
              {recommendedProduct.name}
            </h2>
            <p className="font-inter text-xs text-muted-foreground mb-3">
              {recommendedProduct.topNotes.slice(0, 3).join(', ')} · {recommendedProduct.heartNotes.slice(0, 2).join(', ')}
            </p>
            <div className="flex items-center justify-between">
              <span className="font-playfair text-xl font-bold text-gold">
                {formatPrice(recommendedProduct.price)}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => router.navigate({ to: '/product/$id', params: { id: recommendedProduct.id.toString() } })}
                  className="btn-gold-outline px-3 py-2 rounded font-inter text-xs font-semibold"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleAddToCart(recommendedProduct.id)}
                  className="btn-gold px-3 py-2 rounded font-inter text-xs font-semibold flex items-center gap-1"
                >
                  <ShoppingCart size={12} />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="btn-gold-outline flex-1 py-3 rounded-xl font-inter font-semibold text-sm flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} />
            Retake Quiz
          </button>
          <button
            onClick={() => router.navigate({ to: '/shop' })}
            className="btn-gold flex-1 py-3 rounded-xl font-inter font-semibold text-sm"
          >
            Browse All
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];

  return (
    <div className="page-fade-in px-4 pt-6 pb-4">
      {/* Header */}
      <div className="text-center mb-6">
        <p className="font-inter text-[10px] tracking-[0.3em] text-gold uppercase mb-2">
          Fragrance Finder
        </p>
        <h1 className="font-playfair text-2xl font-bold text-foreground">Find Your Scent</h1>
        <p className="font-inter text-xs text-muted-foreground mt-1">
          Answer {questions.length} quick questions
        </p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between mb-1.5">
          <span className="font-inter text-xs text-muted-foreground">
            Question {currentStep + 1} of {questions.length}
          </span>
          <span className="font-inter text-xs text-gold">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-luxury-surface rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-gold to-gold-light rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Step dots */}
        <div className="flex justify-center gap-2 mt-3">
          {questions.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full transition-all ${
                idx < currentStep
                  ? 'bg-gold'
                  : idx === currentStep
                  ? 'bg-gold w-4'
                  : 'bg-luxury-surface border border-gold-subtle'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question */}
      <div className="card-luxury rounded-2xl p-5 mb-5">
        <h2 className="font-playfair text-lg font-semibold text-foreground text-center mb-5">
          {currentQuestion.question}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {currentQuestion.options.map(option => (
            <button
              key={option.value}
              onClick={() => handleAnswer(currentQuestion.id, option.value)}
              className={`p-4 rounded-xl border transition-all text-center ${
                answers[currentQuestion.id] === option.value
                  ? 'border-gold bg-gold/10 shadow-gold-glow'
                  : 'border-gold-subtle bg-luxury-black hover:border-gold/50 hover:bg-gold/5'
              }`}
            >
              <span className="text-2xl block mb-1.5">{option.emoji}</span>
              <span className="font-inter text-xs font-medium text-foreground">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation hint */}
      <p className="text-center font-inter text-xs text-muted-foreground flex items-center justify-center gap-1">
        Tap an option to continue <ChevronRight size={12} />
      </p>
    </div>
  );
}
