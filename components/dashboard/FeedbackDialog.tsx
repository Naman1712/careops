'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';

interface FeedbackDialogProps {
    children?: React.ReactNode;
}

export function FeedbackDialog({ children }: FeedbackDialogProps) {
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        const feedback = {
            id: Date.now().toString(),
            rating,
            comment,
            date: new Date().toLocaleDateString(),
        };

        const existing = localStorage.getItem('careops_feedback');
        const feedbackList = existing ? JSON.parse(existing) : [];
        feedbackList.push(feedback);
        localStorage.setItem('careops_feedback', JSON.stringify(feedbackList));

        // Reset and close
        setRating(0);
        setComment('');
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || <Button variant="outline">Give Feedback</Button>}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Share your experience</DialogTitle>
                    <DialogDescription>
                        We value your feedback! Please rate your recent visit.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex flex-col gap-2">
                        <Label>Rating</Label>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`p-1 rounded-md hover:bg-muted transition-colors ${rating >= star ? 'text-yellow-500' : 'text-muted-foreground'}`}
                                >
                                    <Star className={`h-6 w-6 ${rating >= star ? 'fill-current' : ''}`} />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="comment">Comments</Label>
                        <Textarea
                            id="comment"
                            placeholder="Tell us what you liked or how we can improve..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={rating === 0}>Submit Feedback</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
