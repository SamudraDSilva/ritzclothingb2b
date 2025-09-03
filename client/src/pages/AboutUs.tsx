import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Award,
  Users,
  Factory,
  TrendingUp,
  Zap,
  Shield,
  Heart,
  Target,
  Star,
  Truck,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export function AboutUs() {
  const navigate = useNavigate();

  // Hero slides data with images from the document context
  const slides = [
    {
      title: "State-of-the-Art Production at Yapahuwa",
      description:
        "With six factories across Sri Lanka, our skilled team at Ritz Clothing delivers top-quality products for global brands.",
      image: "https://www.ritzclothing.lk/images/banner/bn2.jpg",
    },
    {
      title: "Crafting Garments with Perfection",
      description:
        "Specializing in Babywear, Kidswear, Casualwear, and more for leading brands in the UK, USA, South Korea, and Europe.",
      image: "https://www.ritzclothing.lk/images/banner/bn3.jpg",
    },
    {
      title: "Empowering Our Workforce",
      description:
        "As a top employer in the district, we foster equal opportunities and a safe environment for our Ritz family.",
      image: "https://www.ritzclothing.lk/images//banner/bn1.jpg",
    },
    {
      title: "Expanded Production Hub in Nikaweratiya",
      description:
        "Our advanced facility meets the growing demands of our global clientele with cutting-edge technology.",
      image: "https://www.ritzclothing.lk/images//banner/bn-nikawaratiya.jpg",
    },
  ];

  // State for controlling the active slide
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleDotClick = (index) => {
    setCurrentSlide(index);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const stats = [
    { label: "Years in Business", value: "13+", icon: Award },
    { label: "Employees", value: "4,755+", icon: Users },
    { label: "Factories", value: "6", icon: Factory },
    { label: "Monthly Production", value: "3.5M+", icon: TrendingUp },
  ];

  const values = [
    {
      icon: Shield,
      title: "Trust",
      description:
        "Built over years to deliver the best products to our customers, ensuring reliability and quality.",
    },
    {
      icon: Zap,
      title: "Innovation",
      description:
        "Innovating at every point to lead the way in achieving our goals and exceeding expectations.",
    },
    {
      icon: Heart,
      title: "Passion",
      description:
        "Driven by passion to achieve the best and provide products beyond customer expectations.",
    },
    {
      icon: Target,
      title: "Community Focus",
      description:
        "Working for the betterment of the community while aiming to be the best in the industry.",
    },
  ];

  const milestones = [
    {
      year: "2012",
      title: "Company Founded",
      description:
        "Established operations at Nikaweratiya Factory with 60 Machine Operators, now operating with 550.",
    },
    {
      year: "2015",
      title: "Magallegama Acquisition",
      description:
        "Acquired Magallegama Factory with 150 Machine Operators, now operating with 432.",
    },
    {
      year: "2016",
      title: "Polpithigama Factory",
      description:
        "Commenced operations at Polpithigama Factory with 150 Machine Operators, now at 362.",
    },
    {
      year: "2017",
      title: "Alawwa & Humbuluwa Acquisition",
      description:
        "Acquired Alawwa and Humbuluwa Factories with 200 Machine Operators each, now at 334 each.",
    },
    {
      year: "2018",
      title: "Yapahuwa Factory",
      description:
        "Began operations at Yapahuwa Factory with 400 Machine Operators, now at 800.",
    },
    {
      year: "2021",
      title: "Yapahuwa Expansion",
      description:
        "Expanded Yapahuwa Factory to accommodate 800 Machine Operators.",
    },
    {
      year: "2022",
      title: "Ritz Design Centre",
      description:
        "Established the Ritz Design Centre to enhance our design capabilities.",
    },
    {
      year: "2023",
      title: "Nikaweratiya Renovation",
      description:
        "Renovated and expanded Nikaweratiya plant to accommodate 550 Machine Operators.",
    },
    {
      year: "2024",
      title: "Polpithigama New Plant",
      description:
        "Construction of a new plant at Polpithigama to accommodate 2,000 Machine Operators.",
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section with Modern Slideshow */}
      <div className="relative h-[600px] overflow-hidden rounded-3xl">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105"
            }`}
            style={{
              backgroundImage: `url(${slide.image})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundAttachment: "fixed", // Parallax effect
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/40 flex items-center justify-center">
              <div className="text-center text-white space-y-6 px-4 sm:px-8">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight drop-shadow-lg">
                  {slide.title}
                </h1>
                <p className="text-lg sm:text-xl lg:text-2xl max-w-3xl mx-auto leading-relaxed drop-shadow-md">
                  {slide.description}
                </p>
                <div className="flex justify-center gap-4">
                  <Button size="lg" onClick={() => navigate("/products")}>
                    View Products
                  </Button>
                  {/* <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate("/contact")}
                  >
                    Get in Touch
                  </Button> */}
                </div>
              </div>
            </div>
          </div>
        ))}
        {/* Navigation Arrows */}
        <button
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition-colors"
          onClick={handlePrevSlide}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition-colors"
          onClick={handleNextSlide}
        >
          <ChevronRight className="h-6 w-6" />
        </button>
        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`h-3 w-3 rounded-full transition-all ${
                index === currentSlide ? "bg-white scale-125" : "bg-white/50"
              }`}
              onClick={() => handleDotClick(index)}
            />
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="bg-white/60 backdrop-blur-sm border-0 shadow-lg text-center"
          >
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <stat.icon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stat.value}
              </div>
              <div className="text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Mission & Vision */}
      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Target className="h-8 w-8" />
              <h2 className="text-2xl font-bold">Our Mission</h2>
            </div>
            <p className="text-blue-100 text-lg leading-relaxed">
              Innovation at every point to lead the way in achieving our goals,
              delivering trusted products, and providing exceptional value to
              our customers.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-600 to-pink-600 text-white border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <Star className="h-8 w-8" />
              <h2 className="text-2xl font-bold">Our Vision</h2>
            </div>
            <p className="text-purple-100 text-lg leading-relaxed">
              To be the most trusted and reliable apparel sourcing partner in
              the world, known for quality, innovation, and strong partnerships.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Values Section */}
      <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Our Core Values</CardTitle>
          <p className="text-muted-foreground">
            The principles that guide everything we do
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <div key={index} className="text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto">
                  <value.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Our Journey</CardTitle>
          <p className="text-muted-foreground">
            Key milestones in our growth story
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {milestones.map((milestone, index) => (
              <div key={index} className="flex gap-6 items-start">
                <div className="flex-shrink-0">
                  <Badge className="bg-blue-600 text-white px-3 py-1 text-sm font-semibold">
                    {milestone.year}
                  </Badge>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold mb-2">
                    {milestone.title}
                  </h4>
                  <p className="text-muted-foreground">
                    {milestone.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Why Choose Us */}
      <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">
            Why Choose Ritz Clothing?
          </CardTitle>
          <p className="text-muted-foreground">
            What sets us apart in the industry
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Factory className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">
                  Advanced Manufacturing Facilities
                </h4>
                <p className="text-sm text-muted-foreground">
                  Six state-of-the-art factories across Sri Lanka, producing
                  over 3.5 million pieces monthly.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Truck className="h-8 w-8 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Global Reach</h4>
                <p className="text-sm text-muted-foreground">
                  Trusted by leading international brands for high-quality
                  apparel solutions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <CheckCircle className="h-8 w-8 text-purple-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Quality Assurance</h4>
                <p className="text-sm text-muted-foreground">
                  Rigorous quality control ensures every garment meets global
                  standards.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Users className="h-8 w-8 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Skilled Workforce</h4>
                <p className="text-sm text-muted-foreground">
                  Over 4,755 dedicated employees driving excellence in every
                  product.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Zap className="h-8 w-8 text-yellow-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">High Production Capacity</h4>
                <p className="text-sm text-muted-foreground">
                  Industry-leading capacity with specialized factories for
                  diverse apparel categories.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Heart className="h-8 w-8 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Community Commitment</h4>
                <p className="text-sm text-muted-foreground">
                  Dedicated to improving the community through sustainable
                  practices and local employment.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      <Card className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white border-0 shadow-lg">
        <CardContent className="p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Partner with Us?</h2>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Join leading brands who trust Ritz Clothing for premium Babywear,
            Kidswear, Casualwear, and more. Let's create exceptional apparel
            together.
          </p>
          <div className="flex justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              className="bg-white text-blue-600 hover:bg-blue-50"
              onClick={() => navigate("/contact")}
            >
              Contact Us Today
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-black hover:bg-white/10"
              onClick={() => navigate("/products")}
            >
              View Our Products
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
