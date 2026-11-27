import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Pen, 
  Download, 
  Check, 
  RotateCcw,
  User,
  Calendar,
  Building
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Contract {
  id: number;
  userId: number;
  contractNo: string;
  templateName: string;
  pdfUrl: string;
  effectiveDate: string;
  status: string;
  signedAt?: string;
  signatureUrl?: string;
  user: {
    firstName: string;
    lastName: string;
    employeeId: string;
    email: string;
  };
}

export default function ContractSign() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const signatureRef = useRef<SignatureCanvas>(null);
  
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [showSignPad, setShowSignPad] = useState(false);

  useEffect(() => {
    if (id) {
      fetchContract();
    }
  }, [id]);

  const fetchContract = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/contracts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContract(await res.json());
    } catch (error) {
      console.error('Error fetching contract:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSignature = () => {
    signatureRef.current?.clear();
  };

  const handleSign = async () => {
    if (!signatureRef.current || signatureRef.current.isEmpty()) {
      alert(t('Please provide your signature'));
      return;
    }

    setSigning(true);
    try {
      const signatureData = signatureRef.current.toDataURL('image/png');
      const token = localStorage.getItem('token');
      
      await fetch(`/api/contracts/${id}/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ signatureData })
      });

      await fetchContract();
      setShowSignPad(false);
    } catch (error) {
      console.error('Error signing contract:', error);
    } finally {
      setSigning(false);
    }
  };

  const handleDownload = () => {
    if (contract?.pdfUrl) {
      window.open(`/api/contracts/${id}/download`, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">{t('Contract not found')}</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          {t('Employment Contract')}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t('Contract No')}: <span className="font-mono font-medium">{contract.contractNo}</span>
        </p>
      </div>

      {/* Status Banner */}
      <Card className={`border-2 ${contract.status === 'SIGNED' ? 'border-green-400 bg-green-50' : 'border-yellow-400 bg-yellow-50'}`}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {contract.status === 'SIGNED' ? (
              <Check className="w-8 h-8 text-green-500" />
            ) : (
              <Pen className="w-8 h-8 text-yellow-500" />
            )}
            <div>
              <p className="font-semibold">
                {contract.status === 'SIGNED' ? t('Contract Signed') : t('Signature Required')}
              </p>
              <p className="text-sm text-muted-foreground">
                {contract.status === 'SIGNED' 
                  ? `${t('Signed on')} ${new Date(contract.signedAt!).toLocaleDateString()}`
                  : t('Please review and sign the contract below')
                }
              </p>
            </div>
          </div>
          <Badge className={contract.status === 'SIGNED' ? 'bg-green-500' : 'bg-yellow-500'}>
            {contract.status}
          </Badge>
        </CardContent>
      </Card>

      {/* Contract Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {t('Employee Information')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Name')}</span>
              <span className="font-medium">{contract.user.firstName} {contract.user.lastName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Employee ID')}</span>
              <span className="font-mono">{contract.user.employeeId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Email')}</span>
              <span>{contract.user.email}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {t('Contract Details')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Contract No')}</span>
              <span className="font-mono">{contract.contractNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Template')}</span>
              <span className="capitalize">{contract.templateName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('Effective Date')}</span>
              <span>{new Date(contract.effectiveDate).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* PDF Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {t('Contract Document')}
            </span>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              {t('Download PDF')}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg p-8 text-center">
            <FileText className="w-16 h-16 mx-auto text-muted-foreground/70 mb-4" />
            <p className="text-muted-foreground">{t('Contract PDF Preview')}</p>
            <p className="text-sm text-muted-foreground/70 mt-2">{contract.pdfUrl}</p>
            <Button className="mt-4" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              {t('View Full Document')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Signature Section */}
      {contract.status === 'SIGNED' ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              {t('Digital Signature')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg p-4 bg-muted/40 text-center">
              {contract.signatureUrl ? (
                <img 
                  src={contract.signatureUrl} 
                  alt="Signature" 
                  className="max-h-24 mx-auto"
                />
              ) : (
                <p className="text-muted-foreground">{t('Signature recorded')}</p>
              )}
              <p className="text-sm text-muted-foreground/70 mt-2">
                {t('Signed on')} {new Date(contract.signedAt!).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pen className="w-5 h-5" />
              {t('Sign Contract')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!showSignPad ? (
              <div className="text-center py-8">
                <Pen className="w-12 h-12 mx-auto text-muted-foreground/70 mb-4" />
                <p className="text-muted-foreground mb-4">
                  {t('Click below to add your digital signature to this contract')}
                </p>
                <Button 
                  size="lg" 
                  className="bg-primary"
                  onClick={() => setShowSignPad(true)}
                >
                  <Pen className="w-4 h-4 mr-2" />
                  {t('Sign Now')}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">
                  {t('Draw your signature in the box below')}
                </p>
                <div className="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-white">
                  <SignatureCanvas
                    ref={signatureRef}
                    canvasProps={{
                      width: 600,
                      height: 200,
                      className: 'w-full h-[200px] cursor-crosshair'
                    }}
                    backgroundColor="white"
                    penColor="black"
                  />
                </div>
                <div className="flex justify-center gap-4">
                  <Button variant="outline" onClick={() => setShowSignPad(false)}>
                    {t('Cancel')}
                  </Button>
                  <Button variant="outline" onClick={handleClearSignature}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    {t('Clear')}
                  </Button>
                  <Button 
                    onClick={handleSign} 
                    disabled={signing}
                    className="bg-gradient-to-r from-green-500 to-emerald-500"
                  >
                    {signing ? (
                      <span>{t('Signing...')}</span>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        {t('Submit Signature')}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
