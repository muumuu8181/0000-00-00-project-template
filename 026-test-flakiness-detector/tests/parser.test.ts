import { parseJUnitXML } from '../src/parser';
import * as fs from 'fs';

jest.mock('fs');

describe('parseJUnitXML', () => {
  it('should parse a valid JUnit XML report', async () => {
    const xml = `
      <testsuites>
        <testsuite name="suite1" tests="2" failures="1" skipped="0" time="1.5">
          <testcase name="test1" classname="suite1" time="1.0"/>
          <testcase name="test2" classname="suite1" time="0.5">
            <failure message="Error"/>
          </testcase>
        </testsuite>
      </testsuites>
    `;

    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(xml);

    const result = await parseJUnitXML('report.xml');

    expect(result.total).toBe(2);
    expect(result.passed).toBe(1);
    expect(result.failed).toBe(1);
    expect(result.skipped).toBe(0);
    expect(result.testCases).toHaveLength(2);
    expect(result.testCases[0].name).toBe('test1');
    expect(result.testCases[1].name).toBe('test2');
    expect(result.testCases[1].failure).toBe('Test failed');
  });

  it('should handle skipped tests', async () => {
    const xml = `
      <testsuites>
        <testsuite name="suite1">
          <testcase name="test3" classname="suite1">
            <skipped/>
          </testcase>
        </testsuite>
      </testsuites>
    `;

    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.readFileSync as jest.Mock).mockReturnValue(xml);

    const result = await parseJUnitXML('report.xml');

    expect(result.skipped).toBe(1);
    expect(result.testCases[0].skipped).toBe(true);
  });

  it('should throw error if file not found', async () => {
    (fs.existsSync as jest.Mock).mockReturnValue(false);

    await expect(parseJUnitXML('missing.xml')).rejects.toThrow('Report file not found');
  });
});
