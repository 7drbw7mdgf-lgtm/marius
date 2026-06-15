import { Email } from './types';

export const mockEmails: Email[] = [
  {
    id: 'msg-norm-1',
    folder: 'inbox',
    sender: 'Elena Rostova',
    senderEmail: 'elena.rostova@university.edu',
    subject: 'Re: Logistics for next week\'s conference',
    snippet: 'Hi, just double-checking if we are still splitting the Uber from the airport on Tuesday?',
    body: `Hi there,\n\nJust double-checking if we are still splitting the Uber from the airport on Tuesday? My flight lands at 2:15 PM at Terminal 3. Happy to wait at the coffee shop if you're arriving a bit later.\n\nLet me know!\n\nBest,\nElena`,
    date: 'Just now',
    read: false,
    tags: ['logistics', 'conference'],
    type: 'standard'
  },
  {
    id: 'msg-norm-2',
    folder: 'inbox',
    sender: 'Alex Chen',
    senderEmail: 'achen@startup.io',
    subject: 'Coffee chat next Thursday?',
    snippet: 'Would love to catch up and talk about the new local inference tools you mentioned...',
    body: `Hey!\n\nIt's been a while. I saw your recent post about running local inference models efficiently. Our team is actually struggling with cloud costs right now and we're exploring hybrid setups.\n\nWould you be open to grabbing a coffee next Thursday afternoon? I'd love to pick your brain.\n\nCheers,\nAlex`,
    date: '10 mins ago',
    read: true,
    tags: ['networking', 'coffee'],
    type: 'standard'
  },
  {
    id: 'msg-sent-1',
    folder: 'sent',
    sender: 'Alex Chen',
    senderEmail: 'achen@startup.io',
    subject: 'Re: Coffee chat next Thursday?',
    snippet: 'Hey Alex, absolutely. Let\'s do 3 PM at the spot near the office.',
    body: `Hey Alex,\n\nAbsolutely. The hybrid setup has been a game changer for us. Let's do 3 PM at the coffee shop near our office.\n\nSee you then,\nMe`,
    date: '5 mins ago',
    read: true,
    tags: ['networking', 'coffee'],
    type: 'standard'
  },
  {
    id: 'msg-draft-1',
    folder: 'drafts',
    sender: 'Dr. Aris Thorne',
    senderEmail: 'aris.thorne@institute.edu',
    subject: 'Draft: Reviewing the DESeq2 outputs',
    snippet: 'I have started compiling the metrics from the recent cluster run...',
    body: `Aris,\n\nI have started compiling the metrics from the recent cluster run. The variance stabilizing transformation was successful.\n\n[TODO: Insert volcano plot]\n\nLet's review this tomorrow.`,
    date: 'Yesterday',
    read: true,
    tags: ['draft', 'manuscript'],
    type: 'standard'
  },
  {
    id: 'msg-outbox-1',
    folder: 'outbox',
    sender: 'HPC Admin',
    senderEmail: 'admin@hpc.cluster.local',
    subject: 'Quota Increase Request: Project Lung-SC1',
    snippet: 'Requesting a temporary quota increase for the upcoming single-cell analysis batch...',
    body: `Hi Admin,\n\nRequesting a temporary quota increase (+500GB storage, +10 GPU hours) for the upcoming single-cell analysis batch (Project Lung-SC1). We need to process the new cohort by Friday.\n\nThank you,\nMe`,
    date: 'Sending...',
    read: true,
    tags: ['hpc', 'quota'],
    type: 'standard'
  },
  {
    id: 'msg-trash-1',
    folder: 'trash',
    sender: 'VectorCloud Marketing',
    senderEmail: 'sales@vectorcloud.io',
    subject: '10 Ways to optimize your Vector DB',
    snippet: 'Are you struggling with local embeddings? Upgrade to VectorCloud today...',
    body: `Are you struggling with local embeddings? Upgrade to VectorCloud today to unlock cloud GPUs and seamless API access to your data. Click here to claim your 10% discount.`,
    date: '2 Days ago',
    read: true,
    tags: ['spam', 'marketing'],
    type: 'standard'
  },
  {
    id: 'msg-001',
    folder: 'inbox',
    sender: 'SLURM Daemon',
    senderEmail: 'slurm@hpc.cluster.local',
    subject: '[SLURM] Job 489211 (alphafold_run) COMPLETED',
    snippet: 'Job 489211 completed successfully. Output artifacts generated in /projects/af2/results/run_014.',
    body: `Job ID: 489211\nName: alphafold_run\nStatus: COMPLETED\nNode: gpu-node-14\nDuration: 04:12:45\nMemory utilized: 68.4GB\nExit Code: 0\n\nYour protein folding pipeline has finished. The PDB artifacts and DESeq2 JSON outputs have been generated.\n\n---\nMarius Local Model Context:\nThis job corresponds to project PRJ-AFA. Artifacts can be safely linked.`,
    date: '10 mins ago',
    read: false,
    tags: ['hpc', 'cluster', 'success'],
    type: 'hpc',
    attachments: [
      { name: 'run_metrics.log', type: 'text', size: '14 KB' },
      { name: 'bind_script.sh', type: 'script', size: '2 KB', executable: true }
    ],
    aiContext: {
      actionItems: ['Attach DESeq2 outputs to Project Workspace', 'Run downstream validation script (bind_script.sh)'],
      linkedArtifacts: ['/projects/af2/results/run_014']
    }
  },
  {
    id: 'msg-002',
    folder: 'inbox',
    sender: 'Dr. Aris Thorne',
    senderEmail: 'aris.thorne@institute.edu',
    subject: 'Re: Draft Manuscript Review - Nature Submission',
    snippet: 'I still have major concerns with Figure 3. The p-values are not making sense given our previous baseline...',
    body: `We've gone back and forth on this 48 times now.\nI still have major concerns with Figure 3. The p-values are not making sense given our previous baseline. Please review the attached markdown notes and my inline comments in the shared Overleaf document.\n\nIf we can't resolve this by Friday, we need to defer the submission.\n\nAris`,
    date: '1 hour ago',
    read: false,
    tags: ['urgent', 'manuscript'],
    type: 'standard',
    aiContext: {
      summary: 'Supervisor dispute regarding Figure 3 p-values in Nature submission. Friday deadline.',
      actionItems: ['Recalculate baseline p-values', 'Review Overleaf comments', 'Schedule 1:1 meeting before Friday'],
      sentiment: 'frustrated/urgent'
    }
  },
  {
    id: 'msg-003',
    folder: 'inbox',
    sender: 'GitHub Actions',
    senderEmail: 'notifications@github.com',
    subject: 'PR #42: Implement local embeddings cache - Failed Checks',
    snippet: 'Build failed on windows-latest. 3 tests in test_cache.py failed. Please review.',
    body: `Workflow "CI Pipeline" failed for PR #42.\n\nCommit: 8f3a9b2 - "refactor: vector storage optimization"\nAuthor: you\n\nFailures:\n- test_cache_initialization\n- test_concurrent_reads\n- test_encryption_key_rotation\n\nView full logs online or pull artifacts locally.`,
    date: '2 hours ago',
    read: true,
    tags: ['ci/cd', 'github'],
    type: 'github',
    aiContext: {
      actionItems: ['Checkout branch pr-42', 'Run test_cache.py locally', 'Check windows specific path formatting']
    }
  },
  {
    id: 'msg-004',
    folder: 'inbox',
    sender: 'Jem Pipeline',
    senderEmail: 'jem@workflows.local',
    subject: 'Pipeline failure on sequence 4',
    snippet: 'Data ingestion step failed due to missing credentials for external AWS bucket.',
    body: `ERROR [Sequence 4]: S3 Access Denied.\nAttempted to fetch raw_dataset_04.csv from s3://clinical-raw-data.\nEnsure your IAM role is assumed properly.\n\nWould you like to re-run the pipeline with elevated permissions, or attach a different dataset?`,
    date: 'Yesterday',
    read: true,
    tags: ['jem', 'pipeline', 'error'],
    type: 'workflow',
    aiContext: {
      actionItems: ['Link this email to Jem run #992', 'Assume AWS IAM Role locally', 'Resume sequence 4']
    }
  }
];
