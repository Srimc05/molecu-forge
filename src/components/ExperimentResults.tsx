import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Clock, Zap, Download, FlaskConical, AlertTriangle, Target, Lightbulb, TrendingUp, BarChart3 } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from "recharts";

interface PredictionResult {
  property: string;
  value: number;
  unit: string;
  confidence: number;
  interpretation: string;
}

interface ModificationSuggestion {
  id: string;
  description: string;
  modifiedSmiles: string;
  reasoning: string;
  expectedImprovements: string[];
  propertyChanges: {
    property: string;
    original: number;
    modified: number;
    improvement: number;
  }[];
}

interface Visualizations {
  radarChart: Array<{ property: string; value: number; fullMark: number }>;
  confidenceChart: Array<{ property: string; confidence: number }>;
  moleculeStructure: {
    smiles: string;
    name: string;
    svg: string;
    format: string;
  };
}

interface ExperimentResultsProps {
  compoundName: string;
  results?: {
    predictions: PredictionResult[];
    modifications?: ModificationSuggestion[];
    visualizations?: Visualizations;
    aiExplanation?: string;
    runtime?: number;
    modelVersion?: string;
  };
  loading?: boolean;
}

export const ExperimentResults = ({ compoundName, results, loading }: ExperimentResultsProps) => {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analyzing {compoundName}</CardTitle>
          <CardDescription>Running AI-powered predictions...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>Processing...</span>
            </div>
            <Progress value={45} className="h-2" />
          </div>
          <p className="text-sm text-muted-foreground">
            This may take up to 2 minutes. Please wait...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!results) {
    return null;
  }

  const parseAIExplanation = (text: string) => {
    const sections: Record<string, string> = {};
    const sectionRegex = /\*\*([A-Z\s&]+)\*\*\s*([\s\S]*?)(?=\*\*[A-Z\s&]+\*\*|$)/g;
    let match;
    
    while ((match = sectionRegex.exec(text)) !== null) {
      const title = match[1].trim();
      const content = match[2].trim();
      sections[title] = content;
    }
    
    return Object.keys(sections).length > 0 ? sections : { "Analysis": text };
  };

  const aiSections = results.aiExplanation ? parseAIExplanation(results.aiExplanation) : {};

  const handleDownload = (format: 'json' | 'png' | 'pymol') => {
    if (format === 'json') {
      const dataStr = JSON.stringify(results, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `${compoundName.replace(/\s+/g, '_')}_results.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } else if (format === 'png' && results.visualizations?.moleculeStructure) {
      const svg = results.visualizations.moleculeStructure.svg;
      const svgBlob = new Blob([svg], {type: 'image/svg+xml;charset=utf-8'});
      const url = URL.createObjectURL(svgBlob);
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', url);
      linkElement.setAttribute('download', `${compoundName.replace(/\s+/g, '_')}_structure.svg`);
      linkElement.click();
      URL.revokeObjectURL(url);
    } else if (format === 'pymol') {
      const pymolScript = `# PyMOL Session for ${compoundName}\n# SMILES: ${results.visualizations?.moleculeStructure.smiles}\n\n# Load and display molecule\nload ${compoundName.replace(/\s+/g, '_')}.pdb\nshow sticks\ncolor atomic\nset ray_shadows, 0\nset antialias, 2\nset depth_cue, 0`;
      const dataUri = 'data:text/plain;charset=utf-8,'+ encodeURIComponent(pymolScript);
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', `${compoundName.replace(/\s+/g, '_')}_pymol.pml`);
      linkElement.click();
    }
  };

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>{compoundName}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {results.runtime && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {results.runtime.toFixed(1)}s
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Molecular Structure Visualization */}
          {results.visualizations?.moleculeStructure && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2">
                  <FlaskConical className="h-4 w-4" />
                  Molecular Structure
                </h3>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleDownload('png')}>
                    <Download className="h-3 w-3 mr-1" />
                    SVG
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDownload('pymol')}>
                    <Download className="h-3 w-3 mr-1" />
                    PyMOL
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDownload('json')}>
                    <Download className="h-3 w-3 mr-1" />
                    JSON
                  </Button>
                </div>
              </div>
              <Card className="bg-muted/30">
                <CardContent className="p-4">
                  <div 
                    className="flex justify-center items-center"
                    dangerouslySetInnerHTML={{ __html: results.visualizations.moleculeStructure.svg }}
                  />
                  <p className="text-xs text-center text-muted-foreground mt-2 font-mono">
                    SMILES: {results.visualizations.moleculeStructure.smiles}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <Separator />

          {/* Visualizations */}
          {results.visualizations && (
            <Tabs defaultValue="properties" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="properties">Properties</TabsTrigger>
                <TabsTrigger value="radar">Radar Chart</TabsTrigger>
                <TabsTrigger value="confidence">Confidence</TabsTrigger>
              </TabsList>
              
              <TabsContent value="properties" className="space-y-3 mt-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Predicted Properties
                </h3>
                <div className="grid gap-3">
                  {results.predictions.map((pred, index) => (
                    <div key={index} className="border rounded-lg p-3 space-y-2 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{pred.property}</span>
                        <span className="text-sm font-semibold">
                          {pred.value.toFixed(2)} {pred.unit}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Confidence</span>
                          <span>{(pred.confidence * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={pred.confidence * 100} className="h-1" />
                      </div>
                      {pred.interpretation && (
                        <p className="text-xs text-muted-foreground">{pred.interpretation}</p>
                      )}
                    </div>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="radar" className="mt-4">
                <Card>
                  <CardContent className="p-4">
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={results.visualizations.radarChart}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis dataKey="property" tick={{ fill: 'hsl(var(--foreground))' }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Radar name="Properties" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="confidence" className="mt-4">
                <Card>
                  <CardContent className="p-4">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={results.visualizations.confidenceChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="property" tick={{ fill: 'hsl(var(--foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))'
                          }}
                        />
                        <Bar dataKey="confidence" radius={[8, 8, 0, 0]}>
                          {results.visualizations.confidenceChart.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}

          <Separator />

          {/* AI Reasoning Sections */}
          {Object.keys(aiSections).length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2 text-lg">
                <Zap className="h-5 w-5" />
                AI-Powered Scientific Analysis
              </h3>
              
              <div className="grid gap-4">
                {aiSections["DISEASE RELEVANCE"] && (
                  <Card className="border-l-4 border-l-chart-1">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Target className="h-4 w-4" />
                        Disease Relevance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{aiSections["DISEASE RELEVANCE"]}</p>
                    </CardContent>
                  </Card>
                )}
                
                {aiSections["BINDING & MECHANISM"] && (
                  <Card className="border-l-4 border-l-chart-2">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <FlaskConical className="h-4 w-4" />
                        Binding & Mechanism
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{aiSections["BINDING & MECHANISM"]}</p>
                    </CardContent>
                  </Card>
                )}
                
                {aiSections["SAFETY & SIDE EFFECTS"] && (
                  <Card className="border-l-4 border-l-chart-3">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Safety & Side Effects
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{aiSections["SAFETY & SIDE EFFECTS"]}</p>
                    </CardContent>
                  </Card>
                )}
                
                {aiSections["OPTIMIZATION STRATEGY"] && (
                  <Card className="border-l-4 border-l-chart-4">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Lightbulb className="h-4 w-4" />
                        Optimization Strategy
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{aiSections["OPTIMIZATION STRATEGY"]}</p>
                    </CardContent>
                  </Card>
                )}
                
                {aiSections["Analysis"] && !aiSections["DISEASE RELEVANCE"] && (
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{aiSections["Analysis"]}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          <Separator />

          {/* Modification Suggestions */}
          {results.modifications && results.modifications.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5" />
                Suggested Molecular Modifications
              </h3>
              
              <div className="grid gap-4">
                {results.modifications.map((mod, index) => (
                  <Card key={mod.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{mod.description}</CardTitle>
                          <CardDescription className="mt-1">{mod.reasoning}</CardDescription>
                        </div>
                        <Badge variant="secondary">Mod {index + 1}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Expected Improvements:</p>
                        <div className="flex flex-wrap gap-2">
                          {mod.expectedImprovements.map((improvement, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {improvement}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                          <BarChart3 className="h-3 w-3" />
                          Property Changes:
                        </p>
                        <div className="space-y-2">
                          {mod.propertyChanges.map((change, i) => (
                            <div key={i} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30">
                              <span className="font-medium">{change.property}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">{change.original.toFixed(2)}</span>
                                <span className="text-muted-foreground">→</span>
                                <span className="font-semibold">{change.modified.toFixed(2)}</span>
                                <Badge 
                                  variant={change.improvement > 0 ? "default" : "destructive"} 
                                  className="text-xs"
                                >
                                  {change.improvement > 0 ? '+' : ''}{change.improvement}%
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <p className="text-xs text-muted-foreground font-mono bg-muted/20 p-2 rounded">
                        Modified SMILES: {mod.modifiedSmiles}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {results.modelVersion && (
            <div className="flex items-center justify-center pt-4">
              <Badge variant="outline" className="text-xs">
                Model: {results.modelVersion}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};