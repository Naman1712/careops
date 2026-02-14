import { AlertCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface SystemAlert {
    id: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    actionLabel?: string;
    actionLink?: string;
}

interface AlertsBannerProps {
    alerts: SystemAlert[];
}

export function AlertsBanner({ alerts }: AlertsBannerProps) {
    if (alerts.length === 0) return null;

    return (
        <div className="space-y-4">
            {alerts.map((alert) => (
                <Alert key={alert.id} variant={alert.type === 'critical' ? 'destructive' : 'default'} className={alert.type === 'warning' ? 'border-yellow-500 text-yellow-700 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400' : ''}>
                    {alert.type === 'critical' ? <AlertCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                    <AlertTitle>{alert.title}</AlertTitle>
                    <AlertDescription className="flex items-center justify-between">
                        <span>{alert.message}</span>
                        {alert.actionLink && (
                            <Button variant="link" size="sm" asChild className="h-auto p-0 ml-2 font-semibold">
                                <Link href={alert.actionLink}>{alert.actionLabel || 'View'} &rarr;</Link>
                            </Button>
                        )}
                    </AlertDescription>
                </Alert>
            ))}
        </div>
    );
}
