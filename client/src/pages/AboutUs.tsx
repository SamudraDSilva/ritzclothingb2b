import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Award,
  Users,
  Globe,
  Zap,
  Shield,
  Heart,
  Target,
  TrendingUp,
  Factory,
  Truck,
  CheckCircle,
  Star
} from "lucide-react"
import { useNavigate } from "react-router-dom"

export function AboutUs() {
  const navigate = useNavigate()

  const stats = [
    { label: "Years in Business", value: "15+", icon: Award },
    { label: "Happy Clients", value: "5,000+", icon: Users },
    { label: "Countries Served", value: "25+", icon: Globe },
    { label: "Products Delivered", value: "1M+", icon: TrendingUp }
  ]

  const values = [
    {
      icon: Shield,
      title: "Quality First",
      description: "We never compromise on quality. Every product goes through rigorous quality checks."
    },
    {
      icon: Zap,
      title: "Fast Delivery",
      description: "Quick turnaround times without sacrificing quality or attention to detail."
    },
    {
      icon: Heart,
      title: "Customer Focused",
      description: "Your success is our success. We're committed to exceeding your expectations."
    },
    {
      icon: Target,
      title: "Innovation",
      description: "Constantly evolving our processes and products to serve you better."
    }
  ]

  const milestones = [
    {
      year: "2009",
      title: "Company Founded",
      description: "Started as a small family business with a vision to provide quality clothing."
    },
    {
      year: "2012",
      title: "First Major Contract",
      description: "Secured our first enterprise client, marking our entry into B2B market."
    },
    {
      year: "2015",
      title: "International Expansion",
      description: "Expanded operations to serve clients across North America and Europe."
    },
    {
      year: "2018",
      title: "Digital Transformation",
      description: "Launched our online B2B platform to streamline the ordering process."
    },
    {
      year: "2021",
      title: "Sustainability Initiative",
      description: "Committed to eco-friendly practices and sustainable manufacturing."
    },
    {
      year: "2024",
      title: "Next Generation Platform",
      description: "Launched our advanced B2B portal with enhanced customization features."
    }
  ]

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          About Ritz Clothing
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          For over 15 years, we've been crafting premium clothing solutions for businesses worldwide. 
          From custom corporate apparel to bulk orders, we're your trusted partner in professional clothing.
        </p>
        <div className="flex justify-center gap-4">
          <Button size="lg" onClick={() => navigate('/contact')}>
            Get in Touch
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/products')}>
            View Products
          </Button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-white/60 backdrop-blur-sm border-0 shadow-lg text-center">
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <stat.icon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{stat.value}</div>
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
              To empower businesses with high-quality, customizable clothing solutions that enhance 
              their brand identity while providing exceptional value and service excellence.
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
              To be the global leader in B2B clothing solutions, known for innovation, 
              sustainability, and creating lasting partnerships with businesses worldwide.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Values Section */}
      <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Our Core Values</CardTitle>
          <p className="text-muted-foreground">The principles that guide everything we do</p>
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
          <p className="text-muted-foreground">Key milestones in our growth story</p>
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
                  <h4 className="text-lg font-semibold mb-2">{milestone.title}</h4>
                  <p className="text-muted-foreground">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Why Choose Us */}
      <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Why Choose Ritz Clothing?</CardTitle>
          <p className="text-muted-foreground">What sets us apart in the industry</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Factory className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">State-of-the-Art Manufacturing</h4>
                <p className="text-sm text-muted-foreground">
                  Modern facilities with advanced equipment ensuring consistent quality and efficiency.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Truck className="h-8 w-8 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Global Logistics Network</h4>
                <p className="text-sm text-muted-foreground">
                  Reliable shipping and delivery to over 25 countries with real-time tracking.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <CheckCircle className="h-8 w-8 text-purple-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Quality Assurance</h4>
                <p className="text-sm text-muted-foreground">
                  Rigorous quality control processes ensuring every product meets our high standards.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Users className="h-8 w-8 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Dedicated Support Team</h4>
                <p className="text-sm text-muted-foreground">
                  Personal account managers and 24/7 customer support for all your needs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Zap className="h-8 w-8 text-yellow-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Fast Turnaround</h4>
                <p className="text-sm text-muted-foreground">
                  Industry-leading production times without compromising on quality.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-lg bg-white/50">
              <Heart className="h-8 w-8 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Sustainable Practices</h4>
                <p className="text-sm text-muted-foreground">
                  Committed to eco-friendly manufacturing and sustainable business practices.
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
            Join thousands of businesses who trust Ritz Clothing for their apparel needs. 
            Let's create something amazing together.
          </p>
          <div className="flex justify-center gap-4">
            <Button 
              size="lg" 
              variant="secondary" 
              className="bg-white text-blue-600 hover:bg-blue-50"
              onClick={() => navigate('/contact')}
            >
              Contact Us Today
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white/10"
              onClick={() => navigate('/products')}
            >
              View Our Products
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}