package cmd

import (
	"context"
	"fmt"
	"os"
	"strings"

	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/spf13/cobra"

	"128-s3-sync-go/src/storage"
	"128-s3-sync-go/src/storage/local"
	s3storage "128-s3-sync-go/src/storage/s3"
	syncer "128-s3-sync-go/src/sync"
)

var (
	dryRun   bool
	delete   bool
	includes []string
	excludes []string
	region   string
	bucket   string // Optional override if using s3:// without bucket in path? No, URI standard is s3://bucket/path
)

var syncCmd = &cobra.Command{
	Use:   "sync <source> <destination>",
	Short: "Sync files between source and destination",
	Args:  cobra.ExactArgs(2),
	RunE: func(cmd *cobra.Command, args []string) error {
		sourcePath := args[0]
		destPath := args[1]

		ctx := context.Background()

		// Initialize Storage
		sourceStorage, err := createStorage(ctx, sourcePath)
		if err != nil {
			return fmt.Errorf("failed to initialize source storage: %w", err)
		}

		destStorage, err := createStorage(ctx, destPath)
		if err != nil {
			return fmt.Errorf("failed to initialize destination storage: %w", err)
		}

		// Initialize Engine
		options := syncer.Options{
			Delete:   delete,
			DryRun:   dryRun,
			Includes: includes,
			Excludes: excludes,
		}

		engine := syncer.NewEngine(sourceStorage, destStorage, options, os.Stdout)

		if err := engine.Run(ctx); err != nil {
			return err
		}

		return nil
	},
}

func init() {
	RootCmd.AddCommand(syncCmd)

	syncCmd.Flags().BoolVar(&dryRun, "dry-run", false, "Preview changes without executing them")
	syncCmd.Flags().BoolVar(&delete, "delete", false, "Delete files in destination that are not in source")
	syncCmd.Flags().StringSliceVar(&includes, "include", nil, "Glob pattern to include files")
	syncCmd.Flags().StringSliceVar(&excludes, "exclude", nil, "Glob pattern to exclude files")
	syncCmd.Flags().StringVar(&region, "region", "", "AWS Region (overrides AWS_REGION env var)")
}

func createStorage(ctx context.Context, path string) (storage.Storage, error) {
	if strings.HasPrefix(path, "s3://") {
		return createS3Storage(ctx, path)
	}
	return local.New(path)
}

func createS3Storage(ctx context.Context, uri string) (storage.Storage, error) {
	// Parse URI s3://bucket/prefix
	parts := strings.SplitN(strings.TrimPrefix(uri, "s3://"), "/", 2)
	bucketName := parts[0]
	prefix := ""
	if len(parts) > 1 {
		prefix = parts[1]
	}

	// Load AWS Config
	cfgOptions := []func(*config.LoadOptions) error{}
	if region != "" {
		cfgOptions = append(cfgOptions, config.WithRegion(region))
	}

	cfg, err := config.LoadDefaultConfig(ctx, cfgOptions...)
	if err != nil {
		return nil, fmt.Errorf("failed to load aws config: %w", err)
	}

	client := s3.NewFromConfig(cfg)
	return s3storage.New(client, bucketName, prefix), nil
}
