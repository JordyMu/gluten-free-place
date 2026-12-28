import { useState, useEffect } from "react";
import { SEOHead } from "@/components/SEOHead";
import { MapPin, Star, ArrowLeft, Phone, Clock, Globe, CheckCircle, Navigation, Shield, Camera, ChefHat, FileImage, Users, ShieldCheck, ScanLine, Croissant, Coffee, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { RestaurantReviews } from "@/components/reviews/RestaurantReviews";
import { RestaurantPhotoGallery } from "./RestaurantPhotoGallery";
import { BookOrOrderCard } from "./BookOrOrderCard";
import { ServiceAvailability, ServicesGlance, ShareListing } from "./ServiceInfo";
import { supabase } from "@/integrations/supabase/client";

interface RestaurantDetailPageProps {
  restaurant: {
    name: string;
    slug: string;
    address: string;
    city: string;
    country: string;
    hours: string;
    phone: string;
    website: string;
    directionsUrl: string;
    specialty: string;
    overview: string;
    menuHighlights?: string[];
    proTip: string;
    whyPeopleLoveIt?: string[];
    whyTitle?: string;
    icon: string;
    celiacSafe: "dedicated-facility" | "protocols-in-place";
    menuType: "fully-gluten-free" | "mixed-menu";
    rating: number;
    reviewCount: number;
    lat: number;
    lng: number;
    venueType: "bakery" | "restaurant" | "cafe" | "supermarket" | "street-food" | "home-baker" | "gf-products";
    photos: (string | { url: string; caption?: string })[];
    heroImage?: string;
    menuNotes?: string[];
    menuPhotos?: string[];
    fullMenu?: {
      category: string;
      note?: string;
      items: { name: string; price?: string; description?: string }[];
    }[];
    staffKnowledgeScore?: number;
    celiacSafetyScore?: number;
    temporarilyClosed?: boolean;
    services?: {
      dineIn?: { available: boolean; note: string };
      takeaway?: { available: boolean; note: string };
      delivery?: { available: boolean; note: string };
      accessible?: boolean;
      gfPackaging?: boolean;
    };
    nearby?: { label: string; name: string; address?: string; href?: string }[];
  };
  backLink: string;
  backLabel: string;
  hideMenuScanner?: boolean;
  hideAiReviewSummary?: boolean;
}

export const RestaurantDetailPage = ({
  restaurant,
  backLink,
  backLabel,
  hideMenuScanner = false,
  hideAiReviewSummary = false,
}: RestaurantDetailPageProps) => {
  const [aiSummary, setAiSummary] = useState<string>("");
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const hasSidebar = !!restaurant.services;

  const getCeliacSafeBadge = () => {
    switch (restaurant.celiacSafe) {
      case "dedicated-facility":
        return <Badge className="bg-green-100 text-green-800 border-green-300 text-lg px-4 py-2"><Shield className="w-4 h-4 mr-2" />Dedicated GF Facility</Badge>;
      case "protocols-in-place":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300 text-lg px-4 py-2"><CheckCircle className="w-4 h-4 mr-2" />Careful Handling Protocols</Badge>;
      default:
        return null;
    }
  };

  const getMenuTypeBadge = () => {
    switch (restaurant.menuType) {
      case "fully-gluten-free":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 text-lg px-4 py-2">100% Gluten-Free Menu</Badge>;
      case "mixed-menu":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300 text-lg px-4 py-2">GF Options Available</Badge>;
      default:
        return null;
    }
  };

  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-6 h-6 ${i < Math.floor(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
          />
        ))}
        <span className="ml-2 text-2xl font-bold">{rating}</span>
        <span className="text-gray-500 ml-1">({restaurant.reviewCount} reviews)</span>
      </div>
    );
  };

  const renderStaffKnowledgeScore = (score: number) => {
    const getScoreLabel = (s: number) => {
      if (s >= 5) return "Excellent";
      if (s >= 4) return "Very Good";
      if (s >= 3) return "Good";
      if (s >= 2) return "Fair";
      return "Limited";
    };
    
    const getScoreColor = (s: number) => {
      if (s >= 5) return "text-green-600";
      if (s >= 4) return "text-emerald-600";
      if (s >= 3) return "text-amber-600";
      return "text-orange-600";
    };

    return (
      <div className="flex items-center gap-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${i < score ? 'bg-green-500' : 'bg-gray-200'}`}
          />
        ))}
        <span className={`font-semibold ${getScoreColor(score)}`}>{getScoreLabel(score)}</span>
      </div>
    );
  };

  const renderCeliacSafetyScore = (score: number) => {
    const getScoreLabel = (s: number) => {
      if (s >= 9) return "Extremely Safe";
      if (s >= 7) return "Very Safe";
      if (s >= 5) return "Moderately Safe";
      if (s >= 3) return "Use Caution";
      return "High Risk";
    };
    
    const getScoreColor = (s: number) => {
      if (s >= 9) return "bg-green-500";
      if (s >= 7) return "bg-emerald-500";
      if (s >= 5) return "bg-amber-500";
      if (s >= 3) return "bg-orange-500";
      return "bg-red-500";
    };

    const getTextColor = (s: number) => {
      if (s >= 9) return "text-green-600";
      if (s >= 7) return "text-emerald-600";
      if (s >= 5) return "text-amber-600";
      if (s >= 3) return "text-orange-600";
      return "text-red-600";
    };

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="35"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                className="text-gray-200"
              />
              <circle
                cx="40"
                cy="40"
                r="35"
                stroke="currentColor"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={`${(score / 10) * 220} 220`}
                className={getScoreColor(score).replace('bg-', 'text-')}
              />
            </svg>
            <span className={`absolute inset-0 flex items-center justify-center text-2xl font-bold ${getTextColor(score)}`}>
              {score}
            </span>
          </div>
          <div>
            <p className={`font-bold text-lg ${getTextColor(score)}`}>{getScoreLabel(score)}</p>
            <p className="text-gray-500 text-sm">out of 10</p>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (hideAiReviewSummary) return;

    const fetchAISummary = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setAiSummary("Sign in to see an AI summary of community reviews.");
        return;
      }
      setIsLoadingSummary(true);
      try {
        const { data, error } = await supabase.functions.invoke('generate-review-summary', {
          body: { 
            restaurantName: restaurant.name,
            restaurantCity: restaurant.city,
            restaurantCountry: restaurant.country
          }
        });
        
        if (error) throw error;
        if (data?.summary) {
          setAiSummary(data.summary);
        }
      } catch (error) {
        console.error('Error fetching AI summary:', error);
        setAiSummary("Unable to generate review summary at this time.");
      } finally {
        setIsLoadingSummary(false);
      }
    };

    fetchAISummary();
  }, [restaurant.name, restaurant.city, restaurant.country, hideAiReviewSummary]);

  return (
    <>
    <SEOHead
      title={`${restaurant.name} - Gluten-Free in ${restaurant.city} | GlutenFreePlace`}
      description={restaurant.overview.substring(0, 155)}
      canonical={`${backLink}/${restaurant.slug}`}
    />
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link to={backLink} className="inline-flex items-center text-orange-600 hover:text-orange-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {backLabel}
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="relative bg-gradient-to-r from-orange-600 to-amber-500 text-white py-12 bg-cover bg-center"
        style={restaurant.heroImage ? { backgroundImage: `url(${restaurant.heroImage})` } : undefined}
      >
        {restaurant.heroImage && <div className="absolute inset-0 bg-black/50" />}
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="text-6xl mb-4 block">{restaurant.icon}</span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{restaurant.name}</h1>
            <p className="text-xl text-orange-100 mb-4">{restaurant.specialty}</p>
            <div className="flex flex-wrap gap-3 justify-center mb-6">
              {getMenuTypeBadge()}
              {getCeliacSafeBadge()}
            </div>
            <div className="flex justify-center">
              {renderStarRating(restaurant.rating)}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className={hasSidebar ? "max-w-6xl mx-auto lg:grid lg:grid-cols-[1fr_340px] lg:gap-8 lg:items-start" : "max-w-5xl mx-auto"}>
          <div className="min-w-0">
          {/* Static Photos from data */}
          {(() => {
            const hasPhotos = restaurant.photos && restaurant.photos.length > 0;
            const showEmptyPlaceholder = !hasPhotos && restaurant.country === "Canada";
            if (!hasPhotos && !showEmptyPlaceholder) return null;
            return (
              <div className="mb-8">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground mb-3">
                  <Camera className="w-4 h-4" />
                  Featured Photos
                </h3>
                {hasPhotos ? (
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {restaurant.photos!.map((photo, index) => {
                      const isObject = typeof photo === 'object';
                      const photoUrl = isObject ? photo.url : photo;
                      const caption = isObject ? photo.caption : undefined;

                      return (
                        <div key={index} className="shrink-0 flex flex-col items-center gap-1.5">
                          <div className="w-28 h-28 rounded-xl overflow-hidden bg-muted shadow-sm">
                            <img
                              src={photoUrl}
                              alt={caption || `${restaurant.name} photo ${index + 1}`}
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                          {caption && (
                            <span className="text-xs font-medium text-muted-foreground text-center w-28 leading-tight line-clamp-2">
                              {caption}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="shrink-0 flex flex-col items-center gap-1.5">
                        <div className="w-28 h-28 rounded-xl bg-muted/60 border border-dashed border-muted-foreground/30 flex items-center justify-center">
                          <Camera className="w-6 h-6 text-muted-foreground/40" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground/70 text-center w-28 leading-tight">
                          Photos coming soon
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}


          {/* Service availability */}
          {restaurant.services && (
            <ServiceAvailability services={restaurant.services} />
          )}





          {/* Location & Contact */}

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-600" />
                  Location & Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium">{restaurant.address}</p>
                  </div>
                </div>
                {restaurant.hours ? (
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <p>{restaurant.hours}</p>
                  </div>
                ) : null}
                {restaurant.phone ? (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <a href={`tel:${restaurant.phone}`} className="text-orange-600 hover:underline">{restaurant.phone}</a>
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <Button
                    className="w-full bg-red-700 hover:bg-red-800 text-white"
                    onClick={() => window.open(restaurant.directionsUrl, '_blank')}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    Get Directions
                  </Button>
                  {restaurant.website ? (
                    <Button
                      variant="outline"
                      className="w-full border-gray-300 hover:bg-gray-50"
                      onClick={() => window.open(restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`, '_blank')}
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      Website
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full border-gray-300 hover:bg-gray-50 opacity-50 cursor-not-allowed"
                      disabled
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      Website
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Map */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-600" />
                  Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(restaurant.address)}`}
                    allowFullScreen
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* About & Menu */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle>About This Restaurant</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed mb-4">{restaurant.overview}</p>
                {restaurant.proTip && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-amber-800">
                      <strong>💡 Pro Tip:</strong> {restaurant.proTip}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {restaurant.whyPeopleLoveIt && restaurant.whyPeopleLoveIt.length > 0 && (
              <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle>{restaurant.whyTitle ?? "Why people love it"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {restaurant.whyPeopleLoveIt.map((item, index) => (
                      <li key={index} className="flex items-center gap-2 text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}



            {!(restaurant.fullMenu && restaurant.fullMenu.length > 0) && restaurant.menuHighlights && restaurant.menuHighlights.length > 0 && (
            <Card className="border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-orange-600" />
                  Menu Highlights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {restaurant.menuHighlights.map((item, index) => (
                    <li key={index} className="text-gray-700">{item}</li>
                  ))}
                </ul>
                {restaurant.menuNotes && restaurant.menuNotes.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold text-gray-900 mb-2">AI-Assisted Menu Notes:</h4>
                    <ul className="space-y-1 text-sm text-gray-600">
                      {restaurant.menuNotes.map((note, index) => (
                        <li key={index}>• {note}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
            )}
          </div>

          {/* Full Menu */}
          {restaurant.fullMenu && restaurant.fullMenu.length > 0 && (
            <Card className="mb-8 border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-orange-600" />
                  Menu Highlights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="md:columns-2 gap-8 [column-fill:_balance]">
                  {restaurant.fullMenu.map((section, si) => (
                    <div key={si} className="mb-8 break-inside-avoid">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{section.category}</h3>
                      {section.note && <p className="text-sm text-gray-500 mb-3">{section.note}</p>}
                      <ul className="space-y-3">
                        {section.items.map((item, ii) => (
                          <li key={ii}>
                            <div className="flex justify-between items-baseline gap-3">
                              <span className="font-semibold text-gray-900">{item.name}</span>
                              {item.price && <span className="font-semibold text-orange-600 whitespace-nowrap">{item.price}</span>}
                            </div>
                            {item.description && <p className="text-sm text-gray-600">{item.description}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

              </CardContent>
            </Card>
          )}




          {/* Celiac Safety Score */}
          {restaurant.celiacSafetyScore && (
            <Card className="mb-8 border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-green-600" />
                  Is This Place Safe for Celiac?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {renderCeliacSafetyScore(restaurant.celiacSafetyScore)}
                  <div className="space-y-3">
                    <p className="text-gray-600 text-sm">
                      This score is calculated based on facility type, cross-contamination protocols, 
                      staff training, and real user feedback from people with celiac disease.
                    </p>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-green-800 text-sm">
                        <strong>Scoring criteria:</strong> Dedicated GF facilities score highest, followed by 
                        strict protocol adherence and verified staff training.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Staff Knowledge & Menu Photos */}
          {(restaurant.staffKnowledgeScore || (restaurant.menuPhotos && restaurant.menuPhotos.length > 0)) && (
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Staff Knowledge Score */}
              {restaurant.staffKnowledgeScore && (
                <Card className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      Staff Knowledge Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {renderStaffKnowledgeScore(restaurant.staffKnowledgeScore)}
                      <p className="text-gray-600 text-sm">
                        This score reflects how well-trained the staff are in handling celiac-safe food preparation, 
                        understanding cross-contamination risks, and accommodating gluten-free dietary needs.
                      </p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-blue-800 text-sm">
                          <strong>What this means:</strong> A score of 5 indicates staff have excellent knowledge of celiac disease and follow strict protocols.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Menu Photo Proof */}
              {restaurant.menuPhotos && restaurant.menuPhotos.length > 0 && (
                <Card className="border-l-4 border-l-teal-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileImage className="w-5 h-5 text-teal-600" />
                      Photo Proof of GF Menu
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4">
                      Verified photos of the gluten-free menu options available at this restaurant.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {restaurant.menuPhotos.map((photo, index) => (
                        <div key={index} className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                          <img 
                            src={photo} 
                            alt={`GF menu proof ${index + 1}`}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Nearby gluten-free spots */}
          {restaurant.nearby && restaurant.nearby.length > 0 ? (
            <Card className="mb-8 border-l-4 border-l-red-600 bg-gradient-to-r from-red-50 to-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-red-600" />
                  Nearby
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {restaurant.nearby.map((item) => (
                    <div
                      key={`${restaurant.slug}-nearby-${item.label}`}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-red-100 bg-white p-4"
                    >
                      <div className="bg-red-100 rounded-full p-3 flex-shrink-0 self-start">
                        {item.label.toLowerCase().includes("bakery") ? (
                          <Croissant className="w-6 h-6 text-red-600" />
                        ) : item.label.toLowerCase().includes("coffee") ? (
                          <Coffee className="w-6 h-6 text-red-600" />
                        ) : (
                          <ShoppingCart className="w-6 h-6 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-red-700">{item.label}</p>
                        {item.href ? (
                          <Link to={item.href} className="font-semibold text-red-700 underline hover:text-red-900">
                            {item.name}
                          </Link>
                        ) : (
                          <p className="font-semibold text-gray-900">{item.name}</p>
                        )}
                        {item.address && (
                          <p className="text-gray-600 text-sm flex items-start gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                            {item.address}
                          </p>
                        )}
                      </div>
                      {item.href ? (
                        <Link
                          to={item.href}
                          className="inline-flex items-center justify-center gap-1 h-9 px-4 rounded-md border border-red-600 text-red-700 text-sm font-medium hover:bg-red-50 self-start sm:self-auto flex-shrink-0"
                        >
                          View Listing
                        </Link>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-600 text-red-700 hover:bg-red-50 self-start sm:self-auto flex-shrink-0"
                          onClick={() =>
                            window.open(
                              `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                `${item.name} ${item.address ?? item.name}`
                              )}`,
                              "_blank",
                              "noopener,noreferrer"
                            )
                          }
                        >
                          <Navigation className="w-3.5 h-3.5 mr-1" />
                          Directions
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : !hideMenuScanner ? (
            /* Menu Scanner - Coming Soon */
            <Card className="mb-8 border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-50 to-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ScanLine className="w-5 h-5 text-indigo-600" />
                  Menu Scanner
                  <Badge className="ml-2 bg-indigo-100 text-indigo-700 border-indigo-300">Coming Soon</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-100 rounded-full p-4">
                    <ScanLine className="w-8 h-8 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-gray-700 font-medium">Scan any menu to identify gluten-free options instantly</p>
                    <p className="text-gray-500 text-sm mt-1">
                      Upload a photo of a menu and our AI will highlight safe dishes, flag potential risks,
                      and help you order with confidence.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* AI Summary */}
          {!hideAiReviewSummary && (
          <Card className="mb-8 border-l-4 border-l-purple-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                AI Review Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSummary ? (
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ) : (
                <p className="text-gray-700 italic text-lg">"{aiSummary}"</p>
              )}
            </CardContent>
          </Card>
          )}

          {/* Photo Gallery - Owner Uploaded Photos */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <RestaurantPhotoGallery
                restaurantName={restaurant.name}
                restaurantSlug={restaurant.slug}
                restaurantCity={restaurant.city}
                restaurantCountry={restaurant.country}
              />
            </CardContent>
          </Card>

          {/* User Reviews */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>User Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <RestaurantReviews 
                restaurantName={restaurant.name}
                restaurantCity={restaurant.city}
                restaurantCountry={restaurant.country}
              />
            </CardContent>
          </Card>
          </div>

          {/* Sidebar */}
          {hasSidebar && (
            <aside className="space-y-6 mt-8 lg:mt-0 lg:sticky lg:top-24">
              <BookOrOrderCard phone={restaurant.phone} />
              <ServicesGlance
                services={restaurant.services!}
                rating={restaurant.rating}
                reviewCount={restaurant.reviewCount}
              />
              <ShareListing name={restaurant.name} />
            </aside>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default RestaurantDetailPage;
