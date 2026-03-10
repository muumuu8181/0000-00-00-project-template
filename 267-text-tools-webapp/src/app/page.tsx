"use client"

import { useState, useEffect } from "react"
import { transformText, getStats, TransformationType, TextStats } from "@/lib/transformations"
import { Button } from "@/components/ui/Button"
import { Textarea } from "@/components/ui/Textarea"
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/Card"
import { Select } from "@/components/ui/Select"

export default function Home() {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [mode, setMode] = useState<TransformationType>("uppercase")
  const [stats, setStats] = useState<TextStats>({ chars: 0, words: 0, lines: 0 })

  useEffect(() => {
    setStats(getStats(input))
  }, [input])

  const handleTransform = () => {
    const result = transformText(input, mode)
    setOutput(result)
  }

  const handleClear = () => {
      setInput("")
      setOutput("")
      // Keep mode as is
  }

  const handleCopy = () => {
      navigator.clipboard.writeText(output)
      alert("Copied to clipboard!")
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-8 bg-muted/20">
      <div className="w-full max-w-6xl space-y-8">
        <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Text Tools</h1>
            <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
                Transform, clean, and analyze your text.
            </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
            <Card className="flex flex-col h-full">
                <CardHeader>
                    <CardTitle>Input</CardTitle>
                    <CardDescription>
                        {stats.chars} chars | {stats.words} words | {stats.lines} lines
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    <Textarea
                        placeholder="Paste your text here..."
                        className="min-h-[300px] h-full font-mono resize-none"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                </CardContent>
                <CardFooter className="justify-between">
                    <Button variant="outline" onClick={handleClear}>Clear</Button>
                </CardFooter>
            </Card>

            <Card className="flex flex-col h-full">
                <CardHeader>
                    <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 items-center justify-between w-full">
                        <CardTitle>Output</CardTitle>
                        <div className="flex items-center space-x-2 w-full sm:w-auto">
                            <Select
                                value={mode}
                                onChange={(e) => setMode(e.target.value as TransformationType)}
                                className="w-full sm:w-[200px]"
                                aria-label="Select transformation"
                            >
                                <optgroup label="Case Conversion">
                                    <option value="uppercase">UPPERCASE</option>
                                    <option value="lowercase">lowercase</option>
                                    <option value="titlecase">Title Case</option>
                                    <option value="camelcase">camelCase</option>
                                    <option value="snakecase">snake_case</option>
                                    <option value="kebabcase">kebab-case</option>
                                </optgroup>
                                <optgroup label="Lines">
                                    <option value="remove-duplicates">Remove Duplicates</option>
                                    <option value="sort-az">Sort A-Z</option>
                                    <option value="sort-za">Sort Z-A</option>
                                    <option value="sort-length-asc">Sort by Length (Asc)</option>
                                    <option value="sort-length-desc">Sort by Length (Desc)</option>
                                </optgroup>
                                <optgroup label="Extraction">
                                    <option value="extract-emails">Extract Emails</option>
                                    <option value="extract-urls">Extract URLs</option>
                                </optgroup>
                                <optgroup label="Encode/Decode">
                                    <option value="base64-encode">Base64 Encode</option>
                                    <option value="base64-decode">Base64 Decode</option>
                                    <option value="url-encode">URL Encode</option>
                                    <option value="url-decode">URL Decode</option>
                                    <option value="html-encode">HTML Encode</option>
                                    <option value="html-decode">HTML Decode</option>
                                </optgroup>
                            </Select>
                            <Button onClick={handleTransform}>Run</Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1">
                     <Textarea
                        readOnly
                        placeholder="Result will appear here..."
                        className="min-h-[300px] h-full font-mono resize-none bg-muted/50"
                        value={output}
                    />
                </CardContent>
                 <CardFooter className="justify-end">
                    <Button variant="secondary" onClick={handleCopy} disabled={!output}>Copy</Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </main>
  )
}
