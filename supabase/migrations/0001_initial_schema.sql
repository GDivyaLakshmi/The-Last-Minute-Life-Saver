-- Create a function to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create Tasks Table
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    priority INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 5) DEFAULT 3,
    difficulty NUMERIC NOT NULL CHECK (difficulty >= 1.0 AND difficulty <= 3.0) DEFAULT 1.0,
    status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'failed')) DEFAULT 'pending',
    snooze_count INTEGER NOT NULL DEFAULT 0 CHECK (snooze_count >= 0),
    escalation_level INTEGER NOT NULL CHECK (escalation_level BETWEEN 0 AND 3) DEFAULT 0,
    urgency_score NUMERIC NOT NULL DEFAULT 0.0,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Set up RLS Policies for tasks
CREATE POLICY "Users can create their own tasks"
    ON public.tasks FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own tasks"
    ON public.tasks FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
    ON public.tasks FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
    ON public.tasks FOR DELETE
    USING (auth.uid() = user_id);

-- Create trigger for tasks timestamp updating
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create Micro Steps Table
CREATE TABLE IF NOT EXISTS public.micro_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    order_index INTEGER NOT NULL CHECK (order_index >= 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on micro_steps
ALTER TABLE public.micro_steps ENABLE ROW LEVEL SECURITY;

-- Set up RLS Policies for micro_steps (tied to parent tasks)
CREATE POLICY "Users can insert micro steps for their tasks"
    ON public.micro_steps FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = micro_steps.task_id AND tasks.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view micro steps for their tasks"
    ON public.micro_steps FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = micro_steps.task_id AND tasks.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update micro steps for their tasks"
    ON public.micro_steps FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = micro_steps.task_id AND tasks.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = micro_steps.task_id AND tasks.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete micro steps for their tasks"
    ON public.micro_steps FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = micro_steps.task_id AND tasks.user_id = auth.uid()
        )
    );

-- Create trigger for micro_steps timestamp updating
CREATE TRIGGER update_micro_steps_updated_at
    BEFORE UPDATE ON public.micro_steps
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON public.tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_micro_steps_task_id ON public.micro_steps(task_id);
