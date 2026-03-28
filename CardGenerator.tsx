// Generador de tarjetas de prueba con algoritmo de Luhn
import { useState } from 'react';
import { 
  CreditCard, 
  RefreshCw, 
  Trash2, 
  Download, 
  Check,
  Copy,
  AlertCircle,
  Sparkles,
  Shield,
  Upload,
  Filter,
  Search,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCardsContext } from '@/context/CardsContext';
import type { CardBrand } from '@/types';
import { toast } from 'sonner';

const cardBrands: { value: CardBrand; label: string; color: string }[] = [
  { value: 'visa', label: 'Visa', color: 'bg-blue-500' },
  { value: 'mastercard', label: 'Mastercard', color: 'bg-red-500' },
  { value: 'amex', label: 'American Express', color: 'bg-green-500' },
  { value: 'discover', label: 'Discover', color: 'bg-orange-500' },
];

export function CardGenerator() {
  const { 
    cards, 
    isGenerating, 
    generateCards, 
    generateTestSet,
    removeCard, 
    clearCards, 
    exportCards,
    exportFullCards,
    validateCard,
    selectedCards,
    toggleCardSelection,
    selectAllCards,
    deselectAllCards,
    selectByBrand,
    importCards,
  } = useCardsContext();

  const [brand, setBrand] = useState<CardBrand>('visa');
  const [first12Digits, setFirst12Digits] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [manualCVV, setManualCVV] = useState('');
  const [count, setCount] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [importData, setImportData] = useState('');
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  const handleGenerate = () => {
    // Validar primeros 12 dígitos si se proporcionan
    if (first12Digits && first12Digits.length !== 12) {
      toast.error('Los primeros 12 dígitos deben tener exactamente 12 números');
      return;
    }
    
    // Validar CVV manual si se proporciona
    if (manualCVV && (manualCVV.length < 3 || manualCVV.length > 4)) {
      toast.error('El CVV debe tener 3 dígitos (4 para American Express)');
      return;
    }
    
    const newCards = generateCards(
      count, 
      brand, 
      first12Digits || undefined, 
      expiryMonth || undefined, 
      expiryYear || undefined,
      manualCVV || undefined
    );
    toast.success(`${newCards.length} tarjetas generadas y seleccionadas`);
  };

  const handleGenerateTest = () => {
    const testCards = generateTestSet();
    toast.success(`${testCards.length} tarjetas de prueba generadas`);
  };

  const handleCopy = (number: string) => {
    navigator.clipboard.writeText(number);
    toast.success('Número copiado al portapapeles');
  };

  const handleExport = () => {
    const data = exportCards();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tarjetas-seguras-${Date.now()}.json`;
    a.click();
    toast.success('Tarjetas exportadas (enmascaradas)');
  };

  const handleExportFull = () => {
    const data = exportFullCards();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tarjetas-completas-${Date.now()}.json`;
    a.click();
    toast.success('Tarjetas exportadas (completas)');
  };

  const handleImport = () => {
    const success = importCards(importData);
    if (success) {
      toast.success('Tarjetas importadas correctamente');
      setImportData('');
      setIsImportDialogOpen(false);
    } else {
      toast.error('Error al importar tarjetas. Verifica el formato JSON');
    }
  };

  const filteredCards = cards.filter(card => 
    card.number.includes(searchTerm) ||
    card.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.holderName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBrandColor = (brand: string) => {
    const found = cardBrands.find(b => b.value === brand);
    return found?.color || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Generator Card */}
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-100">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            Generador de Tarjetas (Algoritmo de Luhn)
          </CardTitle>
          <CardDescription className="text-slate-400">
            Genera tarjetas de prueba válidas con el algoritmo de Luhn para auditorías de seguridad
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="bg-slate-700 w-full">
              <TabsTrigger value="basic" className="flex-1">Básico</TabsTrigger>
              <TabsTrigger value="advanced" className="flex-1">Avanzado</TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Marca de Tarjeta</Label>
                  <Select value={brand} onValueChange={(v) => setBrand(v as CardBrand)}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      {cardBrands.map((b) => (
                        <SelectItem key={b.value} value={b.value} className="text-slate-100">
                          {b.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Cantidad</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) => setCount(parseInt(e.target.value) || 10)}
                    className="w-full bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="advanced" className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Marca de Tarjeta</Label>
                  <Select value={brand} onValueChange={(v) => setBrand(v as CardBrand)}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-slate-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      {cardBrands.map((b) => (
                        <SelectItem key={b.value} value={b.value} className="text-slate-100">
                          {b.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Primeros 12 dígitos (BIN)</Label>
                  <Input
                    placeholder="123456789012"
                    value={first12Digits}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 12);
                      setFirst12Digits(val);
                    }}
                    maxLength={12}
                    className="bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500"
                  />
                  <p className="text-xs text-slate-500">
                    {first12Digits.length}/12 dígitos
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300 flex items-center gap-2">
                    <Lock className="h-3 w-3" />
                    CVV Manual (opcional)
                  </Label>
                  <Input
                    placeholder="123"
                    value={manualCVV}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, brand === 'amex' ? 4 : 3);
                      setManualCVV(val);
                    }}
                    maxLength={brand === 'amex' ? 4 : 3}
                    className="bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500"
                  />
                  <p className="text-xs text-slate-500">
                    {brand === 'amex' ? '4 dígitos' : '3 dígitos'}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Mes Exp. (MM)</Label>
                  <Input
                    placeholder="12"
                    value={expiryMonth}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 2);
                      setExpiryMonth(val);
                    }}
                    maxLength={2}
                    className="bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Año Exp. (YY)</Label>
                  <Input
                    placeholder="25"
                    value={expiryYear}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 2);
                      setExpiryYear(val);
                    }}
                    maxLength={2}
                    className="bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-300">Cantidad</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) => setCount(parseInt(e.target.value) || 10)}
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap gap-3 items-center">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
              Generar {count} Tarjetas
            </Button>
            
            <Button
              onClick={handleGenerateTest}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Shield className="h-4 w-4 mr-2" />
              Tarjetas de Prueba
            </Button>
            
            {cards.length > 0 && (
              <>
                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Seguro
                </Button>
                
                <Button
                  onClick={handleExportFull}
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Completo
                </Button>
                
                <Button
                  onClick={clearCards}
                  variant="destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpiar
                </Button>
              </>
            )}

            <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Importar
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-slate-100">Importar Tarjetas</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <textarea
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    placeholder="Pega aquí el JSON de tarjetas..."
                    className="w-full h-64 bg-slate-700 border-slate-600 text-slate-100 rounded-lg p-4 font-mono text-sm"
                  />
                  <Button onClick={handleImport} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Upload className="h-4 w-4 mr-2" />
                    Importar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Cards List */}
      {cards.length > 0 && (
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center justify-between flex-wrap gap-2">
              <span className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Tarjetas Generadas ({filteredCards.length}/{cards.length})
              </span>
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary" className="bg-green-600/20 text-green-400">
                  <Check className="h-3 w-3 mr-1" />
                  {selectedCards.size} Seleccionadas
                </Badge>
                <Badge variant="secondary" className="bg-blue-600/20 text-blue-400">
                  <Shield className="h-3 w-3 mr-1" />
                  {cards.filter(c => validateCard(c.number)).length} Válidas
                </Badge>
              </div>
            </CardTitle>
            <CardDescription className="text-slate-400">
              Las tarjetas seleccionadas se usarán en las pruebas de pasarela
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Buscar tarjetas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-700 border-slate-600 text-slate-100"
                />
              </div>
              <Select onValueChange={(v) => selectByBrand(v as CardBrand)}>
                <SelectTrigger className="w-[150px] bg-slate-700 border-slate-600 text-slate-100">
                  <Filter className="h-4 w-4 mr-2" />
                  <span>Filtrar</span>
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {cardBrands.map((b) => (
                    <SelectItem key={b.value} value={b.value} className="text-slate-100">
                      {b.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Selection Controls */}
            <div className="flex gap-2 mb-4">
              <Button
                onClick={selectAllCards}
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300"
              >
                <Check className="h-4 w-4 mr-1" />
                Seleccionar Todas
              </Button>
              <Button
                onClick={deselectAllCards}
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300"
              >
                <AlertCircle className="h-4 w-4 mr-1" />
                Deseleccionar
              </Button>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto">
              {filteredCards.map((card) => (
                <div
                  key={card.id}
                  onClick={() => toggleCardSelection(card.id)}
                  className={`relative p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedCards.has(card.id)
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-slate-600 bg-gradient-to-br from-slate-700 to-slate-800 hover:border-slate-500'
                  }`}
                >
                  <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${getBrandColor(card.brand)}`} />
                  
                  {/* Selection Indicator */}
                  <div className={`absolute top-2 left-2 w-5 h-5 rounded border flex items-center justify-center ${
                    selectedCards.has(card.id)
                      ? 'bg-green-500 border-green-500'
                      : 'border-slate-500 bg-slate-800'
                  }`}>
                    {selectedCards.has(card.id) && <Check className="h-3 w-3 text-white" />}
                  </div>
                  
                  <div className="space-y-2 pt-6">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-mono tracking-wider text-slate-100">
                        {card.formattedNumber}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(card.number);
                        }}
                        className="p-1 hover:bg-slate-600 rounded transition-colors"
                      >
                        <Copy className="h-4 w-4 text-slate-400" />
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <span>Exp: {card.expiryMonth}/{card.expiryYear}</span>
                      <span className="flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        CVV: {card.cvv}
                      </span>
                    </div>
                    
                    <div className="text-xs text-slate-500">
                      {card.holderName}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs border-slate-600 text-slate-400 capitalize">
                        {card.brand}
                      </Badge>
                      
                      {validateCard(card.number) ? (
                        <Badge className="bg-green-600/20 text-green-400 text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Válida
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Inválida
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCard(card.id);
                    }}
                    className="absolute bottom-2 right-2 p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {cards.length === 0 && (
        <Card className="border-slate-700 bg-slate-800/30">
          <CardContent className="p-8 text-center">
            <CreditCard className="h-16 w-16 mx-auto mb-4 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-400 mb-2">No hay tarjetas generadas</h3>
            <p className="text-sm text-slate-500 mb-4">
              Genera tarjetas de prueba para comenzar las auditorías de seguridad
            </p>
            <Button onClick={handleGenerateTest} className="bg-blue-600 hover:bg-blue-700">
              <Shield className="h-4 w-4 mr-2" />
              Generar Tarjetas de Prueba
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
