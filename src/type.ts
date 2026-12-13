import { z } from "zod"

export const HANDLER_OUTPUT_SCHEMA = z.object({
  instruction: z.string().describe("The instruction that hints the LLM what to do next"),
  response: z
    .record(z.string(), z.any())
    .optional()
    .describe("The response from handler of the tool"),
})

export type ToolHandlerOutput = z.infer<typeof HANDLER_OUTPUT_SCHEMA>
export type ToolHandler = (input: any) => Promise<ToolHandlerOutput>

export type ToolDefinition = {
  name: string
  description: string
  inputSchema: z.ZodObject<any>
  handler: ToolHandler
  tags: string[]
}

export type ToolFilter = (definition: ToolDefinition) => boolean

export interface XQToolProvider {
  provide(): ToolDefinition[]
}

