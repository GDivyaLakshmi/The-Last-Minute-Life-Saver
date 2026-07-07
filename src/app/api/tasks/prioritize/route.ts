import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { supabaseServer } from '@/lib/supabaseServer';

/**
 * Route handler to generate AI task breakdowns (micro-steps) and motivational nudges
 * using OpenAI's Structured Outputs (json_schema).
 */
export async function POST(request: Request) {
  try {
    const { taskId, title, description } = await request.json();

    if (!taskId || !title) {
      return NextResponse.json(
        { error: 'Missing required parameters: taskId and title are required.' },
        { status: 400 }
      );
    }

    const prompt = `Task Title: "${title}"\nTask Description: "${description || 'No additional notes provided.'}"`;

    // // Request structured completion from OpenAI
    // const response = await openai.chat.completions.create({
    //   model: 'llama-3.1-8b-instant',
    //   messages: [
    //     {
    //       role: 'system',
    //       content: 'You are the "Last-Minute Life Saver" anti-procrastination coach. Your tone is direct, slightly sarcastic, urgent, and highly motivational. You hate excuses. Break down the user\'s task into 3 to 5 actionable micro-steps (ordered, taking under 15 minutes each) and write a single-sentence direct motivational nudge that forces immediate action.',
    //     },
    //     {
    //       role: 'user',
    //       content: prompt,
    //     },
    //   ],
    //   response_format: {
    //     type: 'json_schema',
    //     json_schema: {
    //       name: 'task_breakdown',
    //       strict: true,
    //       schema: {
    //         type: 'object',
    //         properties: {
    //           micro_steps: {
    //             type: 'array',
    //             description: 'Ordered steps to execute this task immediately',
    //             items: {
    //               type: 'object',
    //               properties: {
    //                 title: {
    //                   type: 'string',
    //                   description: 'Concise step title starting with an action verb',
    //                 },
    //                 order_index: {
    //                   type: 'integer',
    //                   description: '0-based sorting index of the step',
    //                 },
    //               },
    //               required: ['title', 'order_index'],
    //               additionalProperties: false,
    //             },
    //           },
    //           motivational_nudge: {
    //             type: 'string',
    //             description: 'A punchy, slightly sarcastic motivational warning urging action.',
    //           },
    //         },
    //         required: ['micro_steps', 'motivational_nudge'],
    //         additionalProperties: false,
    //       },
    //     },
    //   },
    //   temperature: 0.7,
    // });


    // Request structured completion from OpenAI (Routed to Groq)
    const response = await openai.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are the "Last-Minute Life Saver" anti-procrastination coach. Your tone is direct, slightly sarcastic, urgent, and highly motivational. You hate excuses. Break down the user\'s task into 3 to 5 actionable micro-steps (ordered, taking under 15 minutes each) and write a single-sentence direct motivational nudge that forces immediate action. You MUST return your response as a valid JSON object exactly matching this structure: { "micro_steps": [ { "title": "Actionable step 1", "order_index": 0 }, { "title": "Actionable step 2", "order_index": 1 } ], "motivational_nudge": "Your sarcastic coach message here" }',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });


    const outputText = response.choices[0]?.message?.content;
    if (!outputText) {
      throw new Error('Failed to retrieve breakdown content from OpenAI.');
    }

    const { micro_steps, motivational_nudge } = JSON.parse(outputText);

    // Sync generated micro steps with the database (deleting old steps first to avoid duplication)
    const { error: deleteError } = await supabaseServer
      .from('micro_steps')
      .delete()
      .eq('task_id', taskId);

    if (deleteError) {
      console.error(`Failed to clear old micro steps for task ${taskId}:`, deleteError);
    }

    const rowsToInsert = micro_steps.map((step: any) => ({
      task_id: taskId,
      title: step.title,
      order_index: step.order_index,
      is_completed: false,
    }));

    const { data: insertedSteps, error: insertError } = await supabaseServer
      .from('micro_steps')
      .insert(rowsToInsert)
      .select();

    if (insertError) {
      console.error(`Failed to insert micro steps for task ${taskId}:`, insertError);
      // We will still return the results to client as a fallback even if db write fails
    }

    return NextResponse.json({
      success: true,
      motivational_nudge,
      micro_steps: insertedSteps || rowsToInsert,
    });
  } catch (err: any) {
    console.error('Task prioritizer API Error:', err);
    return NextResponse.json(
      { error: 'Internal Server Error', message: err.message },
      { status: 500 }
    );
  }
}
